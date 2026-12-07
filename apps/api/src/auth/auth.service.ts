import {
  CreateUser,
  GetUser,
  UpdateUser,
} from "../users/repository/users.repository.js";
import bc from "bcrypt";
import jwt from "jsonwebtoken";
import { getResetToken, upsertToken } from "./repository/resetToken.js";
import AuthError from "../utils/exceptions/AuthError.js";
import { SendPassWordResetCode } from "../utils/brevo/sendPasswordResetCode.js";

//LOGIN WITH PASSWORD
interface IAuth {
  email: string;
  password: string;
}

interface IResetPassword {
  userId?: string;
  email?: string;
  reset_token?: string;
  source: "forgot_password" | "change_password";
  old_password?: string;
  new_password?: string;
}

interface IForgotPassword {
  email: string;
}

interface ISignup extends IAuth {
  first_name: string;
  last_name?: string;
}

const secret = process.env.JWT_SECRET as string;
export const LoginWithEmailAndPassword = async (arg: IAuth) => {
  try {
    //check up email on db
    const user = await GetUser(arg.email, "email");

    if (!user || !user.email) {
      throw new AuthError("Invalid Email or Password");
    }

    if (user.is_active === false) {
      throw new AuthError(
        "This account has been deactivated. Contact an administrator.",
      );
    }

    const isMatched = await bc.compare(arg.password, user.password_hash);

    //Check if email and password match with the one on db;
    if (!isMatched) {
      throw new AuthError("Invalid Email or Password");
    }

    //create a new token: 1d
    const token = jwt.sign(
      {
        user_id: user.user_id,
        role: user.role,
      },
      secret,
      {
        expiresIn: "1d",
      },
    );

    //Send back access_token
    return {
      token,
      user: {
        user_id: user.user_id,
        role: user.role,
        profile: user.profile_image_url,
      },
    };
  } catch (e) {
    throw e;
  }
};

export const SignupWithEmailAndPassword = async (arg: ISignup) => {
  //check up email on db
  const user = await GetUser(arg.email, "email");

  //if email don't exist then create user;
  if (user && user.email) {
    throw new AuthError("Email already exist!");
  }

  //create user with email and name, encypted password in db
  const newuser = await CreateUser({
    email: arg.email,
    first_name: arg.first_name || arg.email.split("@")[0],
    last_name: arg.last_name || null,
    password: await bc.hash(arg.password, 10),
  });

  //create a new token: 1d
  const token = jwt.sign(
    {
      user_id: newuser.user_id,
      role: newuser.role,
    },
    secret,
    {
      expiresIn: "1d",
    },
  );

  //Send back access_token
  return { token, user: newuser.user_id };
};

export const PasswordResetService = async (arg: IResetPassword) => {
  //get email from token
  const user =
    arg.source === "change_password"
      ? await GetUser(arg.userId!, "user_id")
      : await GetUser(arg.email!, "email");

    if(!user){
      throw new AuthError("Invalid Request!", 404);
    }
  //1.Email is valid!
  if (arg.source === "forgot_password" && !user?.email) {
    throw new AuthError("This email is not valid");
  }

  if (arg.source === "change_password" && !arg.userId) {
    throw new AuthError("You must be logged in to change your password.");
  }

  //2.compare old passwords (in db and from user)
  if (arg.source === "change_password") {
    const passwordMatches = await bc.compare(
      arg.old_password!,
      user.password_hash,
    );

    if (!passwordMatches) {
      throw new AuthError("Your current password is not correct");
    }
  }

  
  if (arg.source === "forgot_password") {
    //Validate if forget password token;
    if (typeof(arg.email) !== 'string') return;

    const resetToken = await getResetToken(arg.email);

    if(!resetToken){
      throw new AuthError("Invalid Token !");

    }
    if (resetToken.isUsed) {
      throw new AuthError("Token has already been used!");
    }

    //15mins
    if (!resetToken.expires_at || resetToken.expires_at <= new Date()) {
      throw new AuthError("Token has expired!");
    }
   
    //Validate validity
    if (!resetToken.token || resetToken.token !== arg.reset_token) {
      throw new AuthError("Token is invalid!");
    }

    //Change it to used
    await upsertToken({
      email: arg.email,
      is_used: true,
     // expires_at: null,
     // token: null,
    });
  }

  //if matched: change and create new password;
  const changepassword = await bc.hash(arg.new_password as string, 10);

  //Upload to db;
  const updateuser = await UpdateUser(user.user_id, {
    password_hash: changepassword,
  });

  //User should be redirected to /login
  return updateuser;
};

/* i might as well invest in this well! */
export const ForgotPasswordService = async (arg: IForgotPassword) => {
  //Send mails to users!
  const user = await GetUser(arg.email, "email");

  //This is probably a bad idea!
  if (!user) {
    throw new AuthError(`${arg.email} is not found`);
  }

  const generateToken = () => { return Math.trunc(Math.random() * 1000000).toString() };
  const timeout = new Date(Date.now() + 15 * 60 * 1000);

  
  //Email user
 const sendEmail = await SendPassWordResetCode({ email: arg.email, code: generateToken() })
  
 //Then Update
 await upsertToken({
    email: arg.email,
    is_used: false,
    expires_at: timeout,
    token: generateToken(),
  });

  return { message: sendEmail?.message };
};
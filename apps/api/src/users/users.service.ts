import bc from "bcrypt";
import NotFoundError from "../utils/exceptions/NotFound.js";
import {
  CreateUser,
  GetAllUsersDb,
  GetUser,
  UpdateUser,
} from "./repository/users.repository.js";
import { IFilterUser, IUpdateUser } from "../utils/types/interfaces/user.js";
import AuthError from "../utils/exceptions/AuthError.js";

//General
export const GetUserDetails = async (userId: string) => {
  //might different user
  const user = await GetUser(userId);

  if (!user) {
    throw new NotFoundError("User not Found!");
  }

  return user;
};

export const UpdateUserDetails = async (
  userId: string,
  data: IUpdateUser,
  permissions?: string[],
) => {
  //Role is definitely an admin
  if (permissions && permissions.length > 0) {
    //Validate the permission here:
    //  if any of the key in updates object are not in the permission array.
    //  throw unauthorized error!
    Object.keys(data).forEach((update) => {
      if (!permissions.includes(update)) {
        throw new AuthError("Unauthorized access to update user information");
      }
    });
  }

  //USER ARE NOT ALLOWED TO UNBLACKLIST, CHANGE ROLE
  const updated = await UpdateUser(userId, data);
  return updated;
};

//inform organisation by posting on a 'action table' later!
/*export const DeleteUserDetails = async (userId: string) => {
  const user = await GetUser(userId);
  if (!user) {
    throw new NotFoundError("User not found!");
  }

  if (user.role !== "default") {
    throw new AuthError(
      "Unauthorized: Permission denied. Contact dev to remove your account!",
    );
  }
  const deleted = await UpdateUser(userId, {
    user_id: null,
  });

  //Send notice to org;
  return deleted;
};*/

//Audit LogS

export const DeleteUserDetails = async (userId: string) => {
  const user = await GetUser(userId);

  if (!user) {
    throw new NotFoundError("User not found!");
  }

  if (user.is_active === false) {
    throw new AuthError("This account is already deactivated.");
  }

  await UpdateUser(userId, { is_active: false });

  return {
    user_id: userId,
    is_active: false,
    message: "Account deactivated successfully.",
  };
};

//Admin control
export const CreateNewAdminUser = async (
  admin_id: string,
  data: {
    email: string;
    password: string;
  },
) => {
  const user = await GetUser(admin_id);

  if (user && user.role !== "consumer") {
    throw new AuthError(
      "Permission denied: You are not authorized to create a user",
    );
  }

  //create user with email and name,
  const newuser = await CreateUser({
    email: data.email,
    first_name: data.email.split("@")[0],
    password: await bc.hash(data.password, 10),
  });

  return newuser;
};
/*
export const GetAllUsers = async (id: string, filter: IFilterUser) => {
  const user = await GetUser(id);

  if (user && user.role !== "default") {
    throw new AuthError(
      "Permission denied: You are not authorized to view these informations",
    );
  }

  const allusers = await GetAllUsersDb(filter);

  return {
    users: allusers.map((user) => ({
      email: user.email,
      blacklist: user.blacklisted,
      profile: user.profile,
      first_name: user.last_name,
      blacklist_reason: user.blacklisted_reason,
      phone_number: user.phone_number,
      last_number: user.last_name,
      role: user.role,
      created: user.created_at,
      //priority: user.priority,
    })),
  };
};
*/

export const GetAllUsers = async (id: string, filter: IFilterUser) => {
  const user = await GetUser(id);

  if (!user || (user.role !== "admin" && user.role !== "booking_manager")) {
    throw new AuthError("Only administrators can view all users.");
  }

  //Booking manager can only get access to 'distribution_staff'
  if (
    user.role === "booking_manager" &&
    filter.role &&
    filter.role !== "distribution_staff"
  ) {
    throw new AuthError("Booking Manager can only view disttribution staffs.");
  }

  const data = await GetAllUsersDb(filter);
   const users =  data?.users;
  const total =  data?.total;

  return {
    pagination: {
      page: filter.page,
      limit: filter.limit,
      total: total,
      totalPages: Math.ceil(Number(total) / Number(filter.limit)),
    },
    users: users && users.map((user) => ({
      user_id: user.user_id,
      email: user.email,
      blacklist: user.blacklisted,
      profile: user.profile_image_url,
      first_name: user.first_name,
      blacklist_reason: user.blacklisted_reason,
      phone_number: user.phone_number,
      role: user.role,
      created: user.created_at,
    })),
  };
};

//Statistics
export const GetUserStat = async (id: string, filter: IFilterUser) => {
  const user = await GetUser(id);

  if (!user || user.role !== "admin") {
    throw new AuthError("Only administrators can view all users.");
  }

  const allusers = await GetAllUsersDb(filter);

  return {
    users: allusers.users.map((user) => ({
      user_id: user.user_id,
      email: user.email,
      blacklist: user.blacklisted,
      profile: user.profile_image_url,
      first_name: user.first_name,
      blacklist_reason: user.blacklisted_reason,
      phone_number: user.phone_number,
      role: user.role,
      created: user.created_at,
    })),
  };
};

export const GetAdminStat = async (id: string) => {
  //  const stat = await GetGeneralStat(id, "admin");

  return {
    //   total_events : stat.total_events,
    // pending_events: stat.pending_events,
    // completed_events: stat.completed_events,
    // total_users: stat.total_users,
  };
};

import { Router } from "express";
import {
  ForgotPasswordController,
  LoginController,
  PasswordResetController,
  SignupController,
  UserIsAuthorizedCheck,
} from "./auth.controller.js";
import { AuthorizationClientRequest } from "../utils/middleware/auth.js";

const AuthRouter = Router();

//With Auth Token FROM CHALLONGE API
AuthRouter.route("/signup").post(SignupController);

AuthRouter.route("/login").post(LoginController);

AuthRouter.route("/password_reset").post(
  // AuthorizationClientRequest,
  PasswordResetController,
);

AuthRouter.route("/forgot_password").get(ForgotPasswordController);

AuthRouter.route("/authorized").get(UserIsAuthorizedCheck);
export default AuthRouter;

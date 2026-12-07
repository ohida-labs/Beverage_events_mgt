/*
This file called for every authorize request by the browser or discord bot;
*/
import jwt from "jsonwebtoken";
import { NextFunction, Request, Response } from "express";
import AuthError from "../exceptions/AuthError.js";
import { GetUserDetails } from "../../users/users.service.js";

const jwtSecret = process.env.JWT_SECRET as string;

export async function AuthorizationClientRequest(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).end();
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, jwtSecret) as {
      user_id: string;
    };
    //console.log(decoded);//user_id, iat, exp
    req.userId = decoded.user_id;
    const user = await GetUserDetails(req.userId);
    if (!user || user.is_active === false) {
      throw new AuthError("This account is inactive or no longer available.");
    }
    next();
  
} catch (e: unknown) {
  const message = e instanceof Error ? e.message : "";
  const code =
    typeof e === "object" && e !== null && "code" in e
      ? e.code
      : undefined;

  console.log(message);

  if (code === "ERR_JWT_EXPIRED" || message === "jwt expired") {
    throw new AuthError("Session timed-out", 401);
  }

  if (message === "fetch failed") {
    throw new AuthError("Network failed! ", 500);
  }

  if (code === "ERR_JWKS_TIMEOUT") {
    throw new AuthError("Network failed! ", 500);
  }

  if (code === "ERR_JWS_INVALID") {
    throw new AuthError("Invalid token received! ", 400);
  }

  throw new AuthError("Could not Authenticate", 500);

    }
}

//Discord decoding request; Checking if it real
export const AuthorizationBotRequest = () => {};

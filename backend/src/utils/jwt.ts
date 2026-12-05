import jwt, { SignOptions } from "jsonwebtoken";
import { CookieOptions } from "express";
import { env } from "../config/env";
import { AppError } from "./AppError";

export const AUTH_COOKIE_NAME = "travelmate_token";

export interface JwtPayload {
  userId: string;
}

const getJwtSecret = (): string => {
  if (!env.jwtSecret) {
    throw new AppError(
      "Server authentication configuration error: JWT_SECRET is not configured.",
      500
    );
  }
  return env.jwtSecret;
};

export const signAuthToken = (userId: string): string => {
  const secret = getJwtSecret();
  const options: SignOptions = {
    expiresIn: env.jwtExpiresIn as SignOptions["expiresIn"],
  };
  return jwt.sign({ userId }, secret, options);
};

export const verifyAuthToken = (token: string): JwtPayload => {
  const secret = getJwtSecret();
  const decoded = jwt.verify(token, secret);
  if (typeof decoded === "string" || !decoded.userId) {
    throw new AppError("Invalid authentication token.", 401);
  }
  return { userId: String(decoded.userId) };
};

export const getAuthCookieOptions = (): CookieOptions => {
  const isProd = env.nodeEnv === "production";
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  };
};

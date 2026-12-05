import { NextFunction, Response } from "express";
import { JsonWebTokenError, TokenExpiredError } from "jsonwebtoken";
import { isDatabaseConnected } from "../config/database";
import { UserModel, toPublicUser } from "../models/User";
import { AuthenticatedRequest } from "../types";
import { AppError } from "../utils/AppError";
import { AUTH_COOKIE_NAME, verifyAuthToken } from "../utils/jwt";

export const requireAuth = async (
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!isDatabaseConnected()) {
      throw new AppError(
        "Database is not connected. Please configure MONGODB_URI.",
        503
      );
    }

    const token = req.cookies?.[AUTH_COOKIE_NAME] as string | undefined;
    if (!token) {
      throw new AppError("Authentication required. Please log in.", 401);
    }

    const payload = verifyAuthToken(token);
    const user = await UserModel.findById(payload.userId);
    if (!user) {
      throw new AppError("Authenticated user account no longer exists.", 401);
    }

    req.user = toPublicUser(user);
    next();
  } catch (error) {
    if (error instanceof TokenExpiredError) {
      next(new AppError("Session expired. Please log in again.", 401));
      return;
    }
    if (error instanceof JsonWebTokenError) {
      next(new AppError("Invalid authentication session. Please log in.", 401));
      return;
    }
    next(error);
  }
};

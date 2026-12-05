import { NextFunction, Response } from "express";
import { AuthenticatedRequest } from "../types";
import { AppError } from "../utils/AppError";

const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 20;

const userRequestTimestamps = new Map<string, number[]>();

export const checkUserAiRateLimit = (userId: string): boolean => {
  const now = Date.now();
  const timestamps = userRequestTimestamps.get(userId) ?? [];
  const recent = timestamps.filter((ts) => now - ts < WINDOW_MS);

  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    userRequestTimestamps.set(userId, recent);
    return false;
  }

  recent.push(now);
  userRequestTimestamps.set(userId, recent);
  return true;
};

export const aiRateLimiter = (
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): void => {
  const key = req.user?.id || req.ip || "anonymous";
  if (!checkUserAiRateLimit(key)) {
    next(
      new AppError(
        "Rate limit exceeded for AI requests. Please wait a minute before sending another message.",
        429
      )
    );
    return;
  }
  next();
};

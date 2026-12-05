import { NextFunction, Request, Response } from "express";
import { authService } from "../services/auth.service";
import { disconnectUserSockets } from "../sockets";
import { AuthenticatedRequest } from "../types";
import {
  AUTH_COOKIE_NAME,
  getAuthCookieOptions,
  signAuthToken,
  verifyAuthToken,
} from "../utils/jwt";

export const register = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { fullName, email, password } = req.body ?? {};
    const user = await authService.register({ fullName, email, password });
    const token = signAuthToken(user.id);

    res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());
    res.status(201).json({
      success: true,
      message: "Account created successfully.",
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email, password } = req.body ?? {};
    const user = await authService.login({ email, password });
    const token = signAuthToken(user.id);

    res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());
    res.status(200).json({
      success: true,
      message: "Logged in successfully.",
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

export const logout = (req: Request, res: Response): void => {
  const token = req.cookies?.[AUTH_COOKIE_NAME] as string | undefined;
  if (token) {
    try {
      const payload = verifyAuthToken(token);
      disconnectUserSockets(payload.userId);
    } catch {
      // Ignore invalid/expired token during logout
    }
  }

  const cookieOptions = getAuthCookieOptions();
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: cookieOptions.httpOnly,
    secure: cookieOptions.secure,
    sameSite: cookieOptions.sameSite,
    path: cookieOptions.path,
  });

  res.status(200).json({
    success: true,
    message: "Logged out successfully.",
  });
};

export const getMe = (req: AuthenticatedRequest, res: Response): void => {
  res.status(200).json({
    success: true,
    data: { user: req.user },
  });
};

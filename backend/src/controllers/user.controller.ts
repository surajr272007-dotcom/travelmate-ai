import { NextFunction, Response } from "express";
import { userService } from "../services/user.service";
import { AuthenticatedRequest } from "../types";
import { AppError } from "../utils/AppError";

export const updateProfile = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError("Authentication required.", 401);
    }

    const { fullName, homeCity, bio, phone } = req.body ?? {};
    const user = await userService.updateProfile(req.user.id, {
      fullName,
      homeCity,
      bio,
      phone,
    });

    res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

export const updatePreferences = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError("Authentication required.", 401);
    }

    const { chatbotName, theme, currency, defaultBudgetInr, travelStyle } =
      req.body ?? {};
    const user = await userService.updatePreferences(req.user.id, {
      chatbotName,
      theme,
      currency,
      defaultBudgetInr,
      travelStyle,
    });

    res.status(200).json({
      success: true,
      message: "Preferences updated successfully.",
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

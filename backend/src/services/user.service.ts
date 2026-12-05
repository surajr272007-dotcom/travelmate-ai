import { isDatabaseConnected } from "../config/database";
import { PublicUser, toPublicUser, UserModel } from "../models/User";
import { AppError } from "../utils/AppError";

export interface UpdateProfileInput {
  fullName?: string;
  homeCity?: string;
  bio?: string;
  phone?: string;
}

export interface UpdatePreferencesInput {
  chatbotName?: string;
  theme?: "dark" | "light";
  currency?: "INR";
  defaultBudgetInr?: number;
  travelStyle?: "budget" | "balanced" | "comfort";
}

export class UserService {
  public async updateProfile(
    userId: string,
    input: UpdateProfileInput
  ): Promise<PublicUser> {
    if (!isDatabaseConnected()) {
      throw new AppError("Database is not connected.", 503);
    }

    const updateFields: Record<string, unknown> = {};

    if (typeof input.fullName === "string") {
      const trimmed = input.fullName.trim();
      if (trimmed.length < 2) {
        throw new AppError("Full name must be at least 2 characters.", 400);
      }
      updateFields.fullName = trimmed;
    }

    if (typeof input.homeCity === "string") {
      updateFields["profile.homeCity"] = input.homeCity.trim().slice(0, 60);
    }
    if (typeof input.bio === "string") {
      updateFields["profile.bio"] = input.bio.trim().slice(0, 240);
    }
    if (typeof input.phone === "string") {
      updateFields["profile.phone"] = input.phone.trim().slice(0, 20);
    }

    const updated = await UserModel.findByIdAndUpdate(
      userId,
      { $set: updateFields },
      { new: true, runValidators: true }
    );

    if (!updated) {
      throw new AppError("User account not found.", 404);
    }

    return toPublicUser(updated);
  }

  public async updatePreferences(
    userId: string,
    input: UpdatePreferencesInput
  ): Promise<PublicUser> {
    if (!isDatabaseConnected()) {
      throw new AppError("Database is not connected.", 503);
    }

    const updateFields: Record<string, unknown> = {};

    if (typeof input.chatbotName === "string") {
      const trimmed = input.chatbotName.trim();
      if (trimmed.length < 2 || trimmed.length > 40) {
        throw new AppError(
          "Chatbot name must be between 2 and 40 characters.",
          400
        );
      }
      updateFields["preferences.chatbotName"] = trimmed;
    }

    if (input.theme === "dark" || input.theme === "light") {
      updateFields["preferences.theme"] = input.theme;
    }

    if (input.currency !== undefined) {
      if (input.currency !== "INR") {
        throw new AppError("Only INR currency is supported currently.", 400);
      }
      updateFields["preferences.currency"] = "INR";
    }

    if (typeof input.defaultBudgetInr === "number") {
      if (!Number.isFinite(input.defaultBudgetInr) || input.defaultBudgetInr < 500) {
        throw new AppError("Default budget must be at least ₹500.", 400);
      }
      updateFields["preferences.defaultBudgetInr"] = Math.round(
        input.defaultBudgetInr
      );
    }

    if (
      input.travelStyle === "budget" ||
      input.travelStyle === "balanced" ||
      input.travelStyle === "comfort"
    ) {
      updateFields["preferences.travelStyle"] = input.travelStyle;
    }

    const updated = await UserModel.findByIdAndUpdate(
      userId,
      { $set: updateFields },
      { new: true, runValidators: true }
    );

    if (!updated) {
      throw new AppError("User account not found.", 404);
    }

    return toPublicUser(updated);
  }
}

export const userService = new UserService();

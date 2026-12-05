import { Schema, model, models, Document, Model } from "mongoose";

export interface IUserProfile {
  bio?: string;
  phone?: string;
  homeCity?: string;
}

export interface IUserPreferences {
  chatbotName: string;
  theme: "dark" | "light";
  currency: "INR";
  defaultBudgetInr: number;
  travelStyle: "budget" | "balanced" | "comfort";
}

export interface IUser extends Document {
  fullName: string;
  email: string;
  passwordHash: string;
  profile: IUserProfile;
  preferences: IUserPreferences;
  createdAt: Date;
  updatedAt: Date;
}

export interface PublicUser {
  id: string;
  fullName: string;
  email: string;
  profile: IUserProfile;
  preferences: IUserPreferences;
  createdAt: Date;
  updatedAt: Date;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const UserSchema = new Schema<IUser>(
  {
    fullName: {
      type: String,
      required: [true, "Full name is required."],
      trim: true,
      minlength: [2, "Full name must be at least 2 characters."],
      maxlength: [80, "Full name cannot exceed 80 characters."],
    },
    email: {
      type: String,
      required: [true, "Email address is required."],
      unique: true,
      lowercase: true,
      trim: true,
      match: [EMAIL_REGEX, "Please provide a valid email address."],
      index: true,
    },
    passwordHash: {
      type: String,
      required: [true, "Password hash is required."],
      select: false,
    },
    profile: {
      bio: { type: String, trim: true, maxlength: 240, default: "" },
      phone: { type: String, trim: true, maxlength: 20, default: "" },
      homeCity: { type: String, trim: true, maxlength: 60, default: "Bengaluru" },
    },
    preferences: {
      chatbotName: {
        type: String,
        trim: true,
        minlength: 2,
        maxlength: 40,
        default: "TravelMate AI",
      },
      theme: {
        type: String,
        enum: ["dark", "light"],
        default: "dark",
      },
      currency: {
        type: String,
        enum: ["INR"],
        default: "INR",
      },
      defaultBudgetInr: {
        type: Number,
        min: [500, "Minimum budget must be at least ₹500."],
        default: 5000,
      },
      travelStyle: {
        type: String,
        enum: ["budget", "balanced", "comfort"],
        default: "budget",
      },
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export const toPublicUser = (user: IUser): PublicUser => ({
  id: String(user._id),
  fullName: user.fullName,
  email: user.email,
  profile: {
    bio: user.profile?.bio ?? "",
    phone: user.profile?.phone ?? "",
    homeCity: user.profile?.homeCity ?? "Bengaluru",
  },
  preferences: {
    chatbotName: user.preferences?.chatbotName ?? "TravelMate AI",
    theme: user.preferences?.theme ?? "dark",
    currency: user.preferences?.currency ?? "INR",
    defaultBudgetInr: user.preferences?.defaultBudgetInr ?? 5000,
    travelStyle: user.preferences?.travelStyle ?? "budget",
  },
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

export const UserModel: Model<IUser> =
  (models.User as Model<IUser>) || model<IUser>("User", UserSchema);

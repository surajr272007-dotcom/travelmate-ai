import bcrypt from "bcryptjs";
import { isDatabaseConnected } from "../config/database";
import { PublicUser, toPublicUser, UserModel } from "../models/User";
import { AppError } from "../utils/AppError";

export interface RegisterInput {
  fullName: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ensureDatabaseReady = (): void => {
  if (!isDatabaseConnected()) {
    throw new AppError(
      "Database is not connected. Please configure MONGODB_URI in backend/.env.",
      503
    );
  }
};

export class AuthService {
  public async register(input: RegisterInput): Promise<PublicUser> {
    ensureDatabaseReady();

    const fullName = typeof input.fullName === "string" ? input.fullName.trim() : "";
    const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
    const password = typeof input.password === "string" ? input.password : "";

    if (fullName.length < 2) {
      throw new AppError("Full name must be at least 2 characters.", 400);
    }
    if (!EMAIL_REGEX.test(email)) {
      throw new AppError("Please enter a valid email address.", 400);
    }
    if (password.length < 6) {
      throw new AppError("Password must be at least 6 characters.", 400);
    }

    const existingUser = await UserModel.findOne({ email });
    if (existingUser) {
      throw new AppError("An account with this email already exists.", 409);
    }

    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(password, salt);

    const createdUser = await UserModel.create({
      fullName,
      email,
      passwordHash,
    });

    return toPublicUser(createdUser);
  }

  public async login(input: LoginInput): Promise<PublicUser> {
    ensureDatabaseReady();

    const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
    const password = typeof input.password === "string" ? input.password : "";

    if (!EMAIL_REGEX.test(email) || !password) {
      throw new AppError("Email and password are required.", 400);
    }

    const user = await UserModel.findOne({ email }).select("+passwordHash");
    if (!user) {
      throw new AppError("Invalid email or password.", 401);
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new AppError("Invalid email or password.", 401);
    }

    return toPublicUser(user);
  }
}

export const authService = new AuthService();

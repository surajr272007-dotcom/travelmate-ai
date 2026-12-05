import path from "path";
import dotenv from "dotenv";

// Resolve backend/.env reliably whether started from backend/ or monorepo root
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

export interface EnvConfig {
  port: number;
  frontendUrl: string;
  mongodbUri: string;
  geminiApiKey: string;
  geminiModel: string;
  geminiFallbackModels: string[];
  jwtSecret: string;
  jwtExpiresIn: string;
  nodeEnv: "development" | "production" | "test";
}

const parseNodeEnv = (value?: string): EnvConfig["nodeEnv"] => {
  if (value === "production" || value === "test") {
    return value;
  }
  return "development";
};

const cleanEnvValue = (value?: string): string => {
  if (!value) return "";
  return value.trim().replace(/^["']|["']$/g, "");
};

const parseFallbackModels = (value?: string): string[] => {
  const cleaned = cleanEnvValue(value);
  if (!cleaned) {
    return ["gemini-3-flash-preview", "gemini-3.1-flash-lite-preview"];
  }
  return cleaned
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);
};

export const env: EnvConfig = {
  port: Number(process.env.PORT) || 5000,
  frontendUrl: cleanEnvValue(process.env.FRONTEND_URL) || "http://localhost:3000",
  mongodbUri: cleanEnvValue(process.env.MONGODB_URI),
  geminiApiKey: cleanEnvValue(process.env.GEMINI_API_KEY),
  geminiModel: cleanEnvValue(process.env.GEMINI_MODEL) || "gemini-3.1-flash-lite",
  geminiFallbackModels: parseFallbackModels(process.env.GEMINI_FALLBACK_MODELS),
  jwtSecret: cleanEnvValue(process.env.JWT_SECRET),
  jwtExpiresIn: cleanEnvValue(process.env.JWT_EXPIRES_IN) || "7d",
  nodeEnv: parseNodeEnv(process.env.NODE_ENV),
};

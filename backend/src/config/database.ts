import mongoose from "mongoose";
import { env } from "./env";

let isConnected = false;

export const isDatabaseConnected = (): boolean =>
  isConnected && mongoose.connection.readyState === 1;

const hasPlaceholderUri = (uri: string): boolean =>
  !uri || uri.includes("<username>") || uri.includes("<password>");

export const connectDatabase = async (): Promise<void> => {
  if (hasPlaceholderUri(env.mongodbUri)) {
    console.error(
      "[Database] Configuration error: MONGODB_URI is missing or contains placeholder credentials. Set MONGODB_URI in backend/.env to enable MongoDB Atlas persistence."
    );
    return;
  }

  mongoose.connection.on("connected", () => {
    isConnected = true;
    console.info("[Database] Connected to MongoDB Atlas.");
  });

  mongoose.connection.on("error", (err) => {
    isConnected = false;
    console.error("[Database] MongoDB connection error:", err.message);
  });

  mongoose.connection.on("disconnected", () => {
    isConnected = false;
    console.warn("[Database] Disconnected from MongoDB Atlas.");
  });

  try {
    await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 5000,
      family: 4, // Prefer IPv4 on Windows to avoid dual-stack TLS handshake issues
    });
    isConnected = true;
  } catch (error) {
    isConnected = false;
    const message = error instanceof Error ? error.message : "Unknown error";
    const isTlsOrWhitelistError =
      message.includes("SSL alert number 80") ||
      message.includes("IP that isn't whitelisted") ||
      message.includes("MongooseServerSelectionError");

    if (isTlsOrWhitelistError) {
      console.error(
        `[Database] Failed to connect to MongoDB Atlas (${message}). Likely cause: your current public IP address is not in MongoDB Atlas -> Security -> Network Access -> IP Access List.`
      );
    } else {
      console.error(
        `[Database] Failed to connect to MongoDB Atlas: ${message}. Server will continue running, but database-backed endpoints will return 503.`
      );
    }
  }
};

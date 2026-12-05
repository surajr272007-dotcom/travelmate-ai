import { Request } from "express";
import { PublicUser } from "../models/User";

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
}

export interface HealthStatus {
  status: "ok";
  service: string;
  environment: string;
  timestamp: string;
  uptimeSeconds: number;
  database: {
    connected: boolean;
  };
  socketIo: {
    initialized: boolean;
    connectedClients: number;
  };
}

export interface AuthenticatedRequest extends Request {
  user?: PublicUser;
}

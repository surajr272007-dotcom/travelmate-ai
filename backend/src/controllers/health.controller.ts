import { Request, Response } from "express";
import { isDatabaseConnected } from "../config/database";
import { env } from "../config/env";
import { getSocketStatus } from "../sockets";
import { ApiResponse, HealthStatus } from "../types";

export const getHealth = (
  _req: Request,
  res: Response<ApiResponse<HealthStatus>>
): void => {
  res.status(200).json({
    success: true,
    data: {
      status: "ok",
      service: "travelmate-ai-backend",
      environment: env.nodeEnv,
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.round(process.uptime()),
      database: {
        connected: isDatabaseConnected(),
      },
      socketIo: getSocketStatus(),
    },
  });
};

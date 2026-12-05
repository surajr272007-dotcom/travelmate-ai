import { Server as HttpServer } from "http";
import { Server as SocketIOServer } from "socket.io";
import { env } from "../config/env";
import { isDatabaseConnected } from "../config/database";
import { UserModel, toPublicUser } from "../models/User";
import { AUTH_COOKIE_NAME, verifyAuthToken } from "../utils/jwt";
import { registerChatSocketHandlers } from "./chat.socket";

let ioInstance: SocketIOServer | null = null;

const parseCookieValue = (
  cookieHeader: string | undefined,
  name: string
): string | null => {
  if (!cookieHeader) return null;
  const cookies = cookieHeader.split(";");
  for (const part of cookies) {
    const [rawKey, ...rest] = part.trim().split("=");
    if (rawKey === name) {
      return decodeURIComponent(rest.join("="));
    }
  }
  return null;
};

export const initializeSocketServer = (
  httpServer: HttpServer
): SocketIOServer => {
  ioInstance = new SocketIOServer(httpServer, {
    cors: {
      origin: env.frontendUrl,
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  // Authenticate every socket connection via HTTP-only JWT cookie
  ioInstance.use(async (socket, next) => {
    try {
      if (!isDatabaseConnected()) {
        next(new Error("Database is not connected."));
        return;
      }

      const token = parseCookieValue(
        socket.handshake.headers.cookie,
        AUTH_COOKIE_NAME
      );

      if (!token) {
        next(new Error("Authentication required."));
        return;
      }

      const payload = verifyAuthToken(token);
      const user = await UserModel.findById(payload.userId);
      if (!user) {
        next(new Error("Authenticated user not found."));
        return;
      }

      socket.data.user = toPublicUser(user);
      next();
    } catch {
      next(new Error("Invalid or expired authentication session."));
    }
  });

  ioInstance.on("connection", (socket) => {
    const user = socket.data.user;
    if (user?.id) {
      socket.join(`user:${user.id}`);
    }
    console.info(`[Socket.io] Authenticated client connected: ${socket.id}`);

    registerChatSocketHandlers(ioInstance as SocketIOServer, socket);

    socket.on("disconnect", (reason) => {
      console.info(
        `[Socket.io] Client disconnected: ${socket.id} (${reason})`
      );
    });
  });

  console.info("[Socket.io] Authenticated server initialized.");
  return ioInstance;
};

export const disconnectUserSockets = (userId: string): void => {
  if (!ioInstance) return;
  ioInstance.in(`user:${userId}`).disconnectSockets(true);
};

export const getSocketStatus = (): {
  initialized: boolean;
  connectedClients: number;
} => {
  if (!ioInstance) {
    return { initialized: false, connectedClients: 0 };
  }

  return {
    initialized: true,
    connectedClients: ioInstance.engine.clientsCount,
  };
};

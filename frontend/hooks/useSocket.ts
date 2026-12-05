"use client";

import { useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import { AuthUser } from "@/types/travel";

const SOCKET_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export function useSocket(user: AuthUser | null) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setSocket((prev) => {
        prev?.disconnect();
        return null;
      });
      setConnected(false);
      setConnectionError(null);
      return;
    }

    const client = io(SOCKET_URL, {
      withCredentials: true,
      transports: ["websocket", "polling"],
      reconnectionAttempts: 5,
      reconnectionDelay: 1500,
    });

    client.on("connect", () => {
      setConnected(true);
      setConnectionError(null);
    });

    client.on("disconnect", () => {
      setConnected(false);
    });

    client.on("connect_error", (err) => {
      setConnected(false);
      setConnectionError(err.message || "Real-time connection unavailable.");
    });

    setSocket(client);

    return () => {
      client.disconnect();
      setSocket(null);
      setConnected(false);
    };
  }, [user]);

  return { socket, connected, connectionError };
}

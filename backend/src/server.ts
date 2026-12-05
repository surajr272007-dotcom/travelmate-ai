import http from "http";
import app from "./app";
import { env } from "./config/env";
import { connectDatabase } from "./config/database";
import { initializeSocketServer } from "./sockets";

const startServer = async (): Promise<void> => {
  await connectDatabase();

  const httpServer = http.createServer(app);
  initializeSocketServer(httpServer);

  httpServer.listen(env.port, () => {
    console.info(
      `[Server] TravelMate AI backend running on http://localhost:${env.port} (${env.nodeEnv})`
    );
  });
};

startServer().catch((error) => {
  console.error("[Server] Failed to start:", error);
  process.exit(1);
});

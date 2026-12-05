import { Server as SocketIOServer, Socket } from "socket.io";
import { PublicUser } from "../models/User";
import { conversationService } from "../services/conversation.service";
import { checkUserAiRateLimit } from "../middleware/rateLimit.middleware";
import { AppError } from "../utils/AppError";

interface JoinPayload {
  conversationId?: string;
}

interface TypingPayload {
  conversationId?: string;
  isTyping?: boolean;
}

interface SendPayload {
  conversationId?: string;
  content?: string;
}

export const registerChatSocketHandlers = (
  io: SocketIOServer,
  socket: Socket
): void => {
  const user = socket.data.user as PublicUser | undefined;
  if (!user) {
    socket.disconnect(true);
    return;
  }

  socket.on(
    "chat:join",
    async (
      payload: JoinPayload | string,
      ack?: (res: { ok: boolean; error?: string }) => void
    ) => {
      try {
        const conversationId =
          typeof payload === "string" ? payload : payload?.conversationId;
        if (!conversationId || typeof conversationId !== "string") {
          throw new AppError("conversationId is required.", 400);
        }

        // Verify ownership in MongoDB before joining room
        await conversationService.getConversationById(user.id, conversationId);

        const room = `conversation:${conversationId}`;
        await socket.join(room);
        socket.emit("chat:joined", { conversationId });
        ack?.({ ok: true });
      } catch (error) {
        const msg =
          error instanceof AppError
            ? error.message
            : "Failed to join conversation.";
        socket.emit("chat:error", { message: msg });
        ack?.({ ok: false, error: msg });
      }
    }
  );

  socket.on("chat:leave", async (payload: JoinPayload | string) => {
    const conversationId =
      typeof payload === "string" ? payload : payload?.conversationId;
    if (conversationId && typeof conversationId === "string") {
      await socket.leave(`conversation:${conversationId}`);
    }
  });

  socket.on("chat:typing", (payload: TypingPayload) => {
    if (!payload?.conversationId || typeof payload.conversationId !== "string") {
      return;
    }
    const room = `conversation:${payload.conversationId}`;
    socket.to(room).emit("chat:typing", {
      conversationId: payload.conversationId,
      userId: user.id,
      isTyping: Boolean(payload.isTyping),
    });
  });

  socket.on(
    "chat:send",
    async (
      payload: SendPayload,
      ack?: (res: { ok: boolean; error?: string }) => void
    ) => {
      const conversationId = payload?.conversationId;
      const content = payload?.content;

      if (
        !conversationId ||
        typeof conversationId !== "string" ||
        !content ||
        typeof content !== "string"
      ) {
        const msg = "conversationId and message content are required.";
        socket.emit("chat:error", { conversationId, message: msg });
        ack?.({ ok: false, error: msg });
        return;
      }

      if (!checkUserAiRateLimit(user.id)) {
        const msg =
          "Rate limit exceeded. Please wait a minute before sending another message.";
        socket.emit("chat:error", { conversationId, message: msg });
        ack?.({ ok: false, error: msg });
        return;
      }

      const room = `conversation:${conversationId}`;
      try {
        // Ensure socket is joined and user owns conversation
        const { conversation, userMessage, titleUpdated } =
          await conversationService.appendUserMessage(
            user.id,
            conversationId,
            content
          );

        await socket.join(room);

        io.to(room).emit("chat:message", {
          conversationId,
          message: userMessage,
          ...(titleUpdated && { conversationTitle: conversation.title }),
        });

        io.to(room).emit("chat:ai_status", {
          conversationId,
          status: "thinking",
        });

        ack?.({ ok: true });

        const { assistantMessage, conversation: updatedConv } =
          await conversationService.generateAndSaveAssistantReply(
            user,
            conversation,
            userMessage.content
          );

        io.to(room).emit("chat:message", {
          conversationId,
          message: assistantMessage,
          conversationTitle: updatedConv.title,
          destination: updatedConv.destination,
          budgetInr: updatedConv.budgetInr,
        });
      } catch (error) {
        const msg =
          error instanceof AppError
            ? error.message
            : "Failed to process message.";
        socket.emit("chat:error", { conversationId, message: msg });
        ack?.({ ok: false, error: msg });
      } finally {
        io.to(room).emit("chat:ai_status", {
          conversationId,
          status: "idle",
        });
      }
    }
  );

  socket.on("chat:ping", () => {
    socket.emit("chat:pong", {
      timestamp: new Date().toISOString(),
      socketId: socket.id,
      userId: user.id,
    });
  });
};

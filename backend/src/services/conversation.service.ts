import mongoose from "mongoose";
import { isDatabaseConnected } from "../config/database";
import {
  ConversationModel,
  IConversation,
  IMessage,
} from "../models/Conversation";
import { PublicUser } from "../models/User";
import { aiService } from "./ai.service";
import { AppError } from "../utils/AppError";

const ensureDatabaseReady = (): void => {
  if (!isDatabaseConnected()) {
    throw new AppError(
      "Database is not connected. Please configure MONGODB_URI.",
      503
    );
  }
};

const assertValidObjectId = (id: string, label = "conversation ID"): void => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid ${label}.`, 400);
  }
};

const generateTitleFromPrompt = (prompt: string): string => {
  const cleaned = prompt.trim().replace(/\s+/g, " ");
  if (!cleaned) return "New Trip Chat";
  return cleaned.length > 55 ? `${cleaned.slice(0, 52)}...` : cleaned;
};

export interface ConversationSummary {
  id: string;
  title: string;
  destination?: string;
  budgetInr?: number;
  messageCount: number;
  updatedAt: Date;
  createdAt: Date;
}

export class ConversationService {
  public async listConversations(
    userId: string
  ): Promise<ConversationSummary[]> {
    ensureDatabaseReady();
    const docs = await ConversationModel.find({ userId })
      .sort({ updatedAt: -1 })
      .limit(50);

    return docs.map((doc) => ({
      id: String(doc._id),
      title: doc.title,
      destination: doc.destination,
      budgetInr: doc.budgetInr,
      messageCount: doc.messages.length,
      updatedAt: doc.updatedAt,
      createdAt: doc.createdAt,
    }));
  }

  public async createConversation(
    userId: string,
    title?: string
  ): Promise<IConversation> {
    ensureDatabaseReady();
    const safeTitle =
      typeof title === "string" && title.trim()
        ? title.trim().slice(0, 120)
        : "New Trip Chat";

    return ConversationModel.create({
      userId,
      title: safeTitle,
      messages: [],
    });
  }

  public async getConversationById(
    userId: string,
    conversationId: string
  ): Promise<IConversation> {
    ensureDatabaseReady();
    assertValidObjectId(conversationId);

    const conversation = await ConversationModel.findById(conversationId);
    if (!conversation) {
      throw new AppError("Conversation not found.", 404);
    }

    if (String(conversation.userId) !== userId) {
      throw new AppError(
        "You do not have permission to access this conversation.",
        403
      );
    }

    return conversation;
  }

  public async deleteConversation(
    userId: string,
    conversationId: string
  ): Promise<void> {
    ensureDatabaseReady();
    assertValidObjectId(conversationId);

    const conversation = await ConversationModel.findById(conversationId);
    if (!conversation) {
      throw new AppError("Conversation not found.", 404);
    }

    if (String(conversation.userId) !== userId) {
      throw new AppError(
        "You do not have permission to delete this conversation.",
        403
      );
    }

    await conversation.deleteOne();
  }

  public async appendUserMessage(
    userId: string,
    conversationId: string,
    content: string
  ): Promise<{
    conversation: IConversation;
    userMessage: IMessage;
    titleUpdated: boolean;
  }> {
    const trimmed = typeof content === "string" ? content.trim() : "";
    if (!trimmed) {
      throw new AppError("Message content cannot be empty.", 400);
    }
    if (trimmed.length > 2000) {
      throw new AppError("Message cannot exceed 2000 characters.", 400);
    }

    const conversation = await this.getConversationById(userId, conversationId);

    let titleUpdated = false;
    if (
      conversation.messages.length === 0 &&
      conversation.title === "New Trip Chat"
    ) {
      conversation.title = generateTitleFromPrompt(trimmed);
      titleUpdated = true;
    }

    const userMessage: IMessage = {
      role: "user",
      content: trimmed,
      createdAt: new Date(),
    };

    conversation.messages.push(userMessage);
    await conversation.save();

    const savedUserMsg =
      conversation.messages[conversation.messages.length - 1];

    return { conversation, userMessage: savedUserMsg, titleUpdated };
  }

  public async generateAndSaveAssistantReply(
    user: PublicUser,
    conversation: IConversation,
    prompt: string
  ): Promise<{
    assistantMessage: IMessage;
    conversation: IConversation;
  }> {
    const historyBeforePrompt = conversation.messages.slice(0, -1);

    const structured = await aiService.generateTravelResponse({
      user,
      history: historyBeforePrompt,
      prompt,
    });

    if (structured.destinationOverview?.name) {
      conversation.destination = `${structured.destinationOverview.name}, ${structured.destinationOverview.state}`;
    }
    if (structured.budgetBreakdown?.totalEstimatedInr) {
      conversation.budgetInr = structured.budgetBreakdown.totalEstimatedInr;
    }

    const assistantMessage: IMessage = {
      role: "assistant",
      content: structured.summary,
      structuredData: structured,
      createdAt: new Date(),
    };

    conversation.messages.push(assistantMessage);
    await conversation.save();

    const savedAssistantMsg =
      conversation.messages[conversation.messages.length - 1];

    return { assistantMessage: savedAssistantMsg, conversation };
  }

  public async sendMessageAndReply(
    user: PublicUser,
    conversationId: string,
    content: string
  ): Promise<{
    userMessage: IMessage;
    assistantMessage: IMessage;
    conversation: IConversation;
  }> {
    const { conversation, userMessage } = await this.appendUserMessage(
      user.id,
      conversationId,
      content
    );

    const { assistantMessage, conversation: updatedConversation } =
      await this.generateAndSaveAssistantReply(user, conversation, userMessage.content);

    return {
      userMessage,
      assistantMessage,
      conversation: updatedConversation,
    };
  }
}

export const conversationService = new ConversationService();

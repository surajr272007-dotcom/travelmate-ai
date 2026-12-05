import { NextFunction, Response } from "express";
import { conversationService } from "../services/conversation.service";
import { AuthenticatedRequest } from "../types";
import { AppError } from "../utils/AppError";

export const listConversations = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw new AppError("Authentication required.", 401);
    const conversations = await conversationService.listConversations(
      req.user.id
    );
    res.status(200).json({
      success: true,
      data: { conversations },
    });
  } catch (error) {
    next(error);
  }
};

export const createConversation = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw new AppError("Authentication required.", 401);
    const { title } = req.body ?? {};
    const conversation = await conversationService.createConversation(
      req.user.id,
      title
    );
    res.status(201).json({
      success: true,
      data: {
        conversation: {
          id: String(conversation._id),
          title: conversation.title,
          destination: conversation.destination,
          budgetInr: conversation.budgetInr,
          messages: conversation.messages,
          createdAt: conversation.createdAt,
          updatedAt: conversation.updatedAt,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getConversation = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw new AppError("Authentication required.", 401);
    const id = String(req.params.id || "");
    const conversation = await conversationService.getConversationById(
      req.user.id,
      id
    );
    res.status(200).json({
      success: true,
      data: {
        conversation: {
          id: String(conversation._id),
          title: conversation.title,
          destination: conversation.destination,
          budgetInr: conversation.budgetInr,
          messages: conversation.messages,
          createdAt: conversation.createdAt,
          updatedAt: conversation.updatedAt,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteConversation = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw new AppError("Authentication required.", 401);
    const id = String(req.params.id || "");
    await conversationService.deleteConversation(req.user.id, id);
    res.status(200).json({
      success: true,
      message: "Conversation deleted.",
    });
  } catch (error) {
    next(error);
  }
};

export const sendMessage = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw new AppError("Authentication required.", 401);
    const id = String(req.params.id || "");
    const { content } = req.body ?? {};
    const result = await conversationService.sendMessageAndReply(
      req.user,
      id,
      content
    );
    res.status(200).json({
      success: true,
      data: {
        userMessage: result.userMessage,
        assistantMessage: result.assistantMessage,
        conversationTitle: result.conversation.title,
      },
    });
  } catch (error) {
    next(error);
  }
};

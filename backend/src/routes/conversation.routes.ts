import { Router } from "express";
import {
  createConversation,
  deleteConversation,
  getConversation,
  listConversations,
  sendMessage,
} from "../controllers/conversation.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { aiRateLimiter } from "../middleware/rateLimit.middleware";

const router = Router();

router.use(requireAuth);

router.get("/", listConversations);
router.post("/", createConversation);
router.get("/:id", getConversation);
router.delete("/:id", deleteConversation);
router.post("/:id/messages", aiRateLimiter, sendMessage);

export default router;

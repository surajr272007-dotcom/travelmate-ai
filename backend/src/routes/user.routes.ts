import { Router } from "express";
import { updatePreferences, updateProfile } from "../controllers/user.controller";
import { requireAuth } from "../middleware/auth.middleware";

const router = Router();

router.put("/profile", requireAuth, updateProfile);
router.put("/preferences", requireAuth, updatePreferences);

export default router;

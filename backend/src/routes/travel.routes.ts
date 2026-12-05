import { Router } from "express";
import {
  getDestinations,
  listSavedTrips,
  planTrip,
} from "../controllers/travel.controller";
import { requireAuth } from "../middleware/auth.middleware";

const router = Router();

router.post("/plan", requireAuth, planTrip);
router.get("/saved", requireAuth, listSavedTrips);
router.get("/destinations", getDestinations);

export default router;

import { Router } from "express";
import {
  compareTransport,
  getBestMonths,
  getCrowdAnalysis,
} from "../controllers/analytics.controller";

const router = Router();

router.get("/crowd", getCrowdAnalysis);
router.get("/best-months", getBestMonths);
router.get("/transport", compareTransport);

export default router;

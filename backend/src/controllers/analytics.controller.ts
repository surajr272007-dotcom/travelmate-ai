import { Request, Response } from "express";
import { analyticsService } from "../services/analytics.service";

export const getCrowdAnalysis = (req: Request, res: Response): void => {
  const destination =
    typeof req.query.destination === "string" ? req.query.destination : undefined;
  const data = analyticsService.getCrowdIntelligence(destination);
  res.status(200).json({ success: true, data });
};

export const getBestMonths = (req: Request, res: Response): void => {
  const destination =
    typeof req.query.destination === "string" ? req.query.destination : undefined;
  const data = analyticsService.getSeasonalIntelligence(destination);
  res.status(200).json({ success: true, data });
};

export const compareTransport = (req: Request, res: Response): void => {
  const origin =
    typeof req.query.origin === "string" ? req.query.origin : undefined;
  const destination =
    typeof req.query.destination === "string" ? req.query.destination : undefined;
  const travelers =
    typeof req.query.travelers === "string" ? Number(req.query.travelers) : 1;

  const options = analyticsService.compareTransport({
    origin,
    destination,
    travelers: Number.isFinite(travelers) && travelers > 0 ? travelers : 1,
  });

  res.status(200).json({
    success: true,
    data: {
      options,
      disclaimer:
        "All transport fares and durations are estimated; live schedules and ticket prices are not connected.",
    },
  });
};

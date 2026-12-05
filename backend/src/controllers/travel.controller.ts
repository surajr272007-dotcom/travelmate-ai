import { NextFunction, Request, Response } from "express";
import { travelService } from "../services/travel.service";
import { AuthenticatedRequest } from "../types";
import { AppError } from "../utils/AppError";
import { createNotImplementedHandler } from "../utils/notImplemented";

export const planTrip = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  try {
    const {
      origin,
      destination,
      days,
      nights,
      travelers,
      travelStyle,
      requestedBudgetInr,
    } = req.body ?? {};

    if (!destination || typeof destination !== "string" || !destination.trim()) {
      throw new AppError("Destination is required to calculate a trip plan.", 400);
    }

    const parsedDays = Number(days);
    if (!Number.isFinite(parsedDays) || parsedDays < 1 || parsedDays > 30) {
      throw new AppError("Days must be between 1 and 30.", 400);
    }

    const parsedTravelers = Number(travelers ?? 1);
    if (!Number.isFinite(parsedTravelers) || parsedTravelers < 1 || parsedTravelers > 50) {
      throw new AppError("Travelers must be between 1 and 50.", 400);
    }

    const style =
      travelStyle === "balanced" || travelStyle === "comfort"
        ? travelStyle
        : req.user?.preferences?.travelStyle || "budget";

    const plan = travelService.planDeterministicTrip({
      origin: typeof origin === "string" ? origin : req.user?.profile?.homeCity,
      destination: destination.trim(),
      days: Math.round(parsedDays),
      nights: nights !== undefined ? Number(nights) : undefined,
      travelers: Math.round(parsedTravelers),
      travelStyle: style,
      requestedBudgetInr:
        requestedBudgetInr !== undefined ? Number(requestedBudgetInr) : undefined,
    });

    res.status(200).json({
      success: true,
      data: plan,
    });
  } catch (error) {
    next(error);
  }
};

export const getDestinations = (req: Request, res: Response): void => {
  const region =
    typeof req.query.region === "string" ? req.query.region : undefined;
  const destinations = travelService.listDestinations(region);
  res.status(200).json({
    success: true,
    data: {
      destinations,
      disclaimer:
        "Estimated Indian destination profiles based on typical seasonality and budget tiers.",
    },
  });
};

export const listSavedTrips = createNotImplementedHandler("Saved trips persistence");

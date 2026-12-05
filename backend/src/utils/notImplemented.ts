import { Request, Response } from "express";

export const createNotImplementedHandler =
  (featureName: string) =>
  (_req: Request, res: Response): void => {
    res.status(501).json({
      success: false,
      message: `${featureName} is not implemented yet. Scheduled for subsequent development stages.`,
    });
  };

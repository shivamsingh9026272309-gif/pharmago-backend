
import { Request, Response, NextFunction } from "express";

// ==========================================
// NOT FOUND MIDDLEWARE
// ==========================================

export const notFound = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`
  });
};

// ==========================================
// GLOBAL ERROR HANDLER
// ==========================================

export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error("Backend Error:", error);

  if (res.headersSent) {
    next(error);
    return;
  }

  res.status(500).json({
    success: false,
    message: "Internal Server Error"
  });
};

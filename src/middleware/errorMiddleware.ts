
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

  // If headers are already sent
  if (res.headersSent) {
    next(error);
    return;
  }

  const statusCode =
    (error as Error & { statusCode?: number }).statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message:
      statusCode === 500
        ? "Internal Server Error"
        : error.message
  });
};


import {
  Request,
  Response,
  NextFunction,
} from "express";

export const notFound = (
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  res.status(404).json({
    status: "error",
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

export const errorHandler = (
  error: Error & { status?: number; statusCode?: number },
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  console.error("API Error:", error);

  const statusCode = error.statusCode || error.status || 500;

  const safeStatusCode =
    statusCode >= 400 && statusCode <= 599 ? statusCode : 500;

  res.status(safeStatusCode).json({
    status: "error",
    message:
      safeStatusCode === 500
        ? "Internal server error"
        : error.message,
  });
};

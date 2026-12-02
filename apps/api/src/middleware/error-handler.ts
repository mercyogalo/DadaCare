import type { NextFunction, Request, Response } from "express";

import { HttpError } from "../lib/http-error.js";
import { logger } from "../lib/logger.js";

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const statusCode = err instanceof HttpError ? err.statusCode : 500;
  const publicMessage =
    statusCode >= 500
      ? "Something went wrong. Please try again in a moment."
      : err instanceof Error
        ? err.message
        : "Request could not be completed.";

  logger.error({ err, statusCode }, "request failed");
  res.status(statusCode).json({
    error: {
      status: statusCode,
      message: publicMessage,
    },
  });
}

import type { NextFunction, Request, Response } from "express";
import { HttpError } from "../lib/errors";

export function notFoundHandler(_req: Request, _res: Response, next: NextFunction) {
  next(new HttpError(404, "Route not found."));
}

export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  const status = error instanceof HttpError ? error.status : 500;
  const message =
    error instanceof Error ? error.message : "Internal server error.";

  if (status >= 500) {
    console.error(error);
  }

  res.status(status).json({
    message,
    ...(error instanceof HttpError && error.issues
      ? { issues: error.issues }
      : {}),
  });
}

import type { NextFunction, Request, Response } from "express";
import { CSRF_COOKIE, getCookie } from "../lib/cookies";
import { HttpError } from "../lib/errors";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export function verifyCsrfToken(req: Request, _res: Response, next: NextFunction) {
  if (SAFE_METHODS.has(req.method)) {
    next();
    return;
  }

  const cookieToken = getCookie(req, CSRF_COOKIE);
  const headerToken = req.header("X-CSRF-Token");

  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    next(new HttpError(403, "Invalid CSRF token."));
    return;
  }

  next();
}

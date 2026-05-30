import type { NextFunction, Request, Response } from "express";
import { prisma } from "../prisma";
import { SESSION_COOKIE, getCookie } from "../lib/cookies";
import { HttpError } from "../lib/errors";
import { hashToken } from "../lib/password";
import { type SafeUser, toSafeUser } from "../lib/user";

export type AuthenticatedRequest = Request & {
  user: SafeUser;
};

export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  try {
    const user = await getSessionUser(req);

    if (!user) {
      throw new HttpError(401, "Not authenticated.");
    }

    (req as AuthenticatedRequest).user = user;
    next();
  } catch (error) {
    next(error);
  }
}

export function requireAdmin(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  const authReq = req as AuthenticatedRequest;

  if (authReq.user.role !== "admin") {
    next(new HttpError(403, "Only admin users can perform this action."));
    return;
  }

  next();
}

export async function getSessionUser(req: Request): Promise<SafeUser | null> {
  const token = getCookie(req, SESSION_COOKIE);

  if (!token) {
    return null;
  }

  const session = await prisma.session.findUnique({
    where: {
      tokenHash: hashToken(token),
    },
    include: {
      user: true,
    },
  });

  if (!session || session.expiresAt <= new Date()) {
    if (session) {
      await prisma.session.delete({
        where: {
          id: session.id,
        },
      });
    }

    return null;
  }

  return toSafeUser(session.user);
}

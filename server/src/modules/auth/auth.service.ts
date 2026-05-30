import type { Response, Request } from "express";
import { randomBytes, randomUUID } from "node:crypto";
import { prisma } from "../../prisma";
import {
  CSRF_COOKIE,
  SESSION_COOKIE,
  buildCsrfCookie,
  buildSessionCookie,
  clearSessionCookie,
  getCookie,
} from "../../lib/cookies";
import { HttpError } from "../../lib/errors";
import { hashPassword, hashToken, verifyPassword } from "../../lib/password";
import { toSafeUser } from "../../lib/user";

const SESSION_DAYS = 7;
const SESSION_MAX_AGE_SECONDS = SESSION_DAYS * 24 * 60 * 60;

export function issueCsrfToken(req: Request, res: Response) {
  const token = randomBytes(32).toString("base64url");

  res.setHeader("Set-Cookie", buildCsrfCookie(token, req));

  return token;
}

export async function registerUser(input: {
  name: string;
  username: string;
  password: string;
  avatarUrl?: string;
}) {
  try {
    const passwordHash = await hashPassword(input.password);

    const user = await prisma.user.create({
      data: {
        id: randomUUID(),
        name: input.name,
        username: input.username,
        passwordHash,
        role: "guest",
        avatarUrl: input.avatarUrl || null,
        isOnline: true,
      },
    });

    return toSafeUser(user);
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      throw new HttpError(409, "Username is already taken.");
    }

    throw error;
  }
}

export async function loginUser(input: { username: string; password: string }) {
  const user = await prisma.user.findUnique({
    where: {
      username: input.username,
    },
  });

  if (!user || !(await verifyPassword(input.password, user.passwordHash))) {
    throw new HttpError(401, "Invalid username or password.");
  }

  const updatedUser = await prisma.user.update({
    where: {
      id: user.id,
    },
    data: {
      isOnline: true,
    },
  });

  return toSafeUser(updatedUser);
}

export async function attachSession(req: Request, res: Response, userId: string) {
  const token = randomBytes(32).toString("base64url");
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);

  await prisma.session.create({
    data: {
      id: randomUUID(),
      tokenHash,
      userId,
      expiresAt,
    },
  });

  res.setHeader(
    "Set-Cookie",
    buildSessionCookie(
      `${SESSION_COOKIE}=${token}; Max-Age=${SESSION_MAX_AGE_SECONDS}`,
      req
    )
  );
}

export async function logoutUser(req: Request, res: Response) {
  const token = getCookie(req, SESSION_COOKIE);

  if (token) {
    await prisma.session.deleteMany({
      where: {
        tokenHash: hashToken(token),
      },
    });
  }

  clearSessionCookie(req, res);
}

function isUniqueConstraintError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}

export { CSRF_COOKIE };

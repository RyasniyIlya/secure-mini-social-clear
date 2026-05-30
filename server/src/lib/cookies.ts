import type { Request, Response } from "express";
import { env } from "../config/env";

export const SESSION_COOKIE = "sms_session";
export const CSRF_COOKIE = "sms_csrf";

export function getCookie(req: Request, name: string) {
  const cookieHeader = req.headers.cookie;

  if (!cookieHeader) {
    return null;
  }

  const cookies = cookieHeader.split(";").map((cookie) => cookie.trim());
  const target = cookies.find((cookie) => cookie.startsWith(`${name}=`));

  if (!target) {
    return null;
  }

  return decodeURIComponent(target.slice(name.length + 1));
}

export function clearSessionCookie(req: Request, res: Response) {
  res.setHeader(
    "Set-Cookie",
    buildSessionCookie(`${SESSION_COOKIE}=; Max-Age=0`, req)
  );
}

export function buildSessionCookie(baseCookie: string, req?: Request) {
  return `${baseCookie}; HttpOnly; ${getCookieSecurityAttributes(req)}; Path=/${getCookieDomainAttribute()}`;
}

export function buildCsrfCookie(token: string, req?: Request) {
  return `${CSRF_COOKIE}=${token}; ${getCookieSecurityAttributes(req)}; Path=/${getCookieDomainAttribute()}`;
}

export function getCookieSecurityAttributes(req?: Request) {
  const origin = req?.header("Origin") ?? "";
  const forwardedProto = req?.header("X-Forwarded-Proto") ?? "";
  const isLocalOrigin =
    origin.startsWith("http://localhost") ||
    origin.startsWith("http://127.0.0.1");
  const isHostedEnvironment =
    env.NODE_ENV === "production" ||
    env.RENDER === "true" ||
    env.CLIENT_URL.startsWith("https://") ||
    origin.startsWith("https://") ||
    forwardedProto
      .split(",")
      .some((proto) => proto.trim().toLowerCase() === "https");

  return !isLocalOrigin && isHostedEnvironment
    ? "SameSite=None; Secure"
    : "SameSite=Lax";
}

function getCookieDomainAttribute() {
  return env.COOKIE_DOMAIN ? `; Domain=${env.COOKIE_DOMAIN}` : "";
}

import { Router } from "express";
import { getSessionUser } from "../../middleware/auth";
import { createRateLimiter } from "../../middleware/rateLimit";
import { HttpError } from "../../lib/errors";
import { parseBody } from "../../lib/parseBody";
import { attachSession, issueCsrfToken, loginUser, logoutUser, registerUser } from "./auth.service";
import { loginSchema, registerSchema } from "./auth.schemas";

export const authRouter = Router();

const authLimiter = createRateLimiter({ windowMs: 15 * 60_000, max: 10 });

authRouter.get("/csrf", (req, res) => {
  const csrfToken = issueCsrfToken(req, res);

  res.json({ csrfToken });
});

authRouter.post("/register", authLimiter, async (req, res, next) => {
  try {
    const input = parseBody(registerSchema, req.body);
    const user = await registerUser(input);

    await attachSession(req, res, user.id);

    res.status(201).json({ user });
  } catch (error) {
    next(error);
  }
});

authRouter.post("/login", authLimiter, async (req, res, next) => {
  try {
    const input = parseBody(loginSchema, req.body);
    const user = await loginUser(input);

    await attachSession(req, res, user.id);

    res.json({ user });
  } catch (error) {
    next(error);
  }
});

authRouter.post("/logout", async (req, res, next) => {
  try {
    await logoutUser(req, res);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

authRouter.get("/me", async (req, res, next) => {
  try {
    const user = await getSessionUser(req);

    if (!user) {
      throw new HttpError(401, "Not authenticated.");
    }

    res.json({ user });
  } catch (error) {
    next(error);
  }
});

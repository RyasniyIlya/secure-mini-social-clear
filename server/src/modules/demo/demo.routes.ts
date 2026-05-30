import { Router } from "express";
import { clearSessionCookie } from "../../lib/cookies";
import { requireAdmin, requireAuth } from "../../middleware/auth";
import { resetDemoData } from "./demo.service";

export const demoRouter = Router();

demoRouter.post("/reset", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const result = await resetDemoData();

    clearSessionCookie(req, res);

    res.json(result);
  } catch (error) {
    next(error);
  }
});

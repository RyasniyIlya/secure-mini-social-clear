import { Router } from "express";
import { type AuthenticatedRequest, requireAuth } from "../../middleware/auth";
import { parseBody } from "../../lib/parseBody";
import { toggleReactionSchema } from "./reactions.schemas";
import { toggleReaction } from "./reactions.service";

export const reactionsRouter = Router();

reactionsRouter.post("/toggle", requireAuth, async (req, res, next) => {
  try {
    const authReq = req as AuthenticatedRequest;
    const input = parseBody(toggleReactionSchema, req.body);
    const result = await toggleReaction({
      ...input,
      userId: authReq.user.id,
    });

    res.status(result.action === "added" ? 201 : 200).json(result);
  } catch (error) {
    next(error);
  }
});

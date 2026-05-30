import { Router } from "express";
import { parseBody } from "../../lib/parseBody";
import { type AuthenticatedRequest, requireAuth } from "../../middleware/auth";
import { votePollSchema } from "./pollVotes.schemas";
import { voteInPoll } from "./pollVotes.service";

export const pollVotesRouter = Router();

pollVotesRouter.post("/", requireAuth, async (req, res, next) => {
  try {
    const authReq = req as AuthenticatedRequest;
    const input = parseBody(votePollSchema, req.body);
    const vote = await voteInPoll(input, authReq.user.id);

    res.status(200).json(vote);
  } catch (error) {
    next(error);
  }
});

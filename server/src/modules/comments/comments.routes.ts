import { Router } from "express";
import { type AuthenticatedRequest, requireAuth } from "../../middleware/auth";
import { parseBody } from "../../lib/parseBody";
import { createCommentSchema, updateCommentSchema } from "./comments.schemas";
import { createComment, deleteOwnedComment, updateOwnedComment } from "./comments.service";

export const commentsRouter = Router();

commentsRouter.post("/", requireAuth, async (req, res, next) => {
  try {
    const authReq = req as AuthenticatedRequest;
    const input = parseBody(createCommentSchema, req.body);
    const newComment = await createComment(input, authReq.user.id);

    res.status(201).json(newComment);
  } catch (error) {
    next(error);
  }
});

commentsRouter.patch("/:commentId", requireAuth, async (req, res, next) => {
  try {
    const authReq = req as AuthenticatedRequest;
    const input = parseBody(updateCommentSchema, req.body);
    const updatedComment = await updateOwnedComment(
      req.params.commentId,
      authReq.user.id,
      input.text
    );

    res.json(updatedComment);
  } catch (error) {
    next(error);
  }
});

commentsRouter.delete("/:commentId", requireAuth, async (req, res, next) => {
  try {
    const authReq = req as AuthenticatedRequest;

    await deleteOwnedComment(req.params.commentId, authReq.user.id);

    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

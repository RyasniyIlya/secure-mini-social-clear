import { Router } from "express";
import { type AuthenticatedRequest, requireAuth } from "../../middleware/auth";
import { parseBody } from "../../lib/parseBody";
import { createPostSchema, updatePostSchema } from "./posts.schemas";
import { createPost, deleteOwnedPost, updateOwnedPost } from "./posts.service";

export const postsRouter = Router();

postsRouter.post("/", requireAuth, async (req, res, next) => {
  try {
    const authReq = req as AuthenticatedRequest;
    const input = parseBody(createPostSchema, req.body);
    const newPost = await createPost(input, authReq.user.id);

    res.status(201).json(newPost);
  } catch (error) {
    next(error);
  }
});

postsRouter.patch("/:postId", requireAuth, async (req, res, next) => {
  try {
    const authReq = req as AuthenticatedRequest;
    const input = parseBody(updatePostSchema, req.body);
    const updatedPost = await updateOwnedPost(
      req.params.postId,
      authReq.user.id,
      input
    );

    res.json(updatedPost);
  } catch (error) {
    next(error);
  }
});

postsRouter.delete("/:postId", requireAuth, async (req, res, next) => {
  try {
    const authReq = req as AuthenticatedRequest;

    await deleteOwnedPost(req.params.postId, authReq.user.id);

    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

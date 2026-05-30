import { Router } from "express";
import { z } from "zod";
import { type AuthenticatedRequest, requireAuth } from "../../middleware/auth";
import { prisma } from "../../prisma";
import { toSafeUser } from "../../lib/user";

export const feedRouter = Router();

const feedQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(20),
  cursor: z.string().optional(),
});

feedRouter.get("/", requireAuth, async (req, res, next) => {
  try {
    const authReq = req as AuthenticatedRequest;
    const query = feedQuerySchema.parse(req.query);

    const [users, posts, comments, reactions, pollVotes] = await Promise.all([
      prisma.user.findMany({
        orderBy: {
          username: "asc",
        },
      }),
      prisma.post.findMany({
        orderBy: {
          createdAt: "desc",
        },
        take: query.limit + 1,
        ...(query.cursor
          ? {
              cursor: {
                id: query.cursor,
              },
              skip: 1,
            }
          : {}),
      }),
      prisma.comment.findMany({
        orderBy: {
          createdAt: "asc",
        },
      }),
      prisma.reaction.findMany(),
      prisma.pollVote.findMany(),
    ]);

    const visiblePosts = posts.slice(0, query.limit);
    const nextCursor = posts.length > query.limit ? visiblePosts.at(-1)?.id : null;

    res.json({
      currentUserId: authReq.user.id,
      users: users.map(toSafeUser),
      posts: visiblePosts,
      comments,
      reactions,
      pollVotes,
      nextCursor,
    });
  } catch (error) {
    next(error);
  }
});

import { randomUUID } from "node:crypto";
import type { z } from "zod";
import { HttpError } from "../../lib/errors";
import { prisma } from "../../prisma";
import { votePollSchema } from "./pollVotes.schemas";

type VotePollInput = z.infer<typeof votePollSchema>;

export async function voteInPoll(input: VotePollInput, userId: string) {
  const post = await prisma.post.findUnique({
    where: {
      id: input.postId,
    },
    select: {
      id: true,
      type: true,
      options: true,
    },
  });

  if (!post) {
    throw new HttpError(404, "Post not found.");
  }

  if (post.type !== "poll") {
    throw new HttpError(400, "You can vote only in poll posts.");
  }

  if (input.optionIndex >= post.options.length) {
    throw new HttpError(400, "Poll option does not exist.");
  }

  return prisma.pollVote.upsert({
    where: {
      postId_userId: {
        postId: post.id,
        userId,
      },
    },
    update: {
      optionIndex: input.optionIndex,
    },
    create: {
      id: randomUUID(),
      postId: post.id,
      userId,
      optionIndex: input.optionIndex,
    },
  });
}

import { randomUUID } from "node:crypto";
import { prisma } from "../../prisma";
import { HttpError } from "../../lib/errors";

export async function toggleReaction(input: {
  postId: string;
  userId: string;
  type: "like" | "love" | "fire" | "sad";
}) {
  const postExists = await prisma.post.findUnique({
    where: {
      id: input.postId,
    },
  });

  if (!postExists) {
    throw new HttpError(404, "Post not found.");
  }

  const existingReaction = await prisma.reaction.findFirst({
    where: {
      postId: input.postId,
      userId: input.userId,
    },
  });

  if (existingReaction?.type === input.type) {
    await prisma.reaction.delete({
      where: {
        id: existingReaction.id,
      },
    });

    return {
      action: "removed" as const,
      reaction: existingReaction,
    };
  }

  if (existingReaction) {
    const updatedReaction = await prisma.reaction.update({
      where: {
        id: existingReaction.id,
      },
      data: {
        type: input.type,
      },
    });

    return {
      action: "updated" as const,
      reaction: updatedReaction,
    };
  }

  const newReaction = await prisma.reaction.create({
    data: {
      id: randomUUID(),
      postId: input.postId,
      userId: input.userId,
      type: input.type,
    },
  });

  return {
    action: "added" as const,
    reaction: newReaction,
  };
}

import { randomUUID } from "node:crypto";
import { prisma } from "../../prisma";
import { HttpError } from "../../lib/errors";

export async function createComment(input: { postId: string; text: string }, authorId: string) {
  const postExists = await prisma.post.findUnique({
    where: {
      id: input.postId,
    },
  });

  if (!postExists) {
    throw new HttpError(404, "Post not found.");
  }

  return prisma.comment.create({
    data: {
      id: randomUUID(),
      postId: input.postId,
      authorId,
      text: input.text,
    },
  });
}

export async function updateOwnedComment(
  commentId: string,
  userId: string,
  text: string
) {
  const comment = await getOwnedComment(commentId, userId);

  return prisma.comment.update({
    where: {
      id: comment.id,
    },
    data: {
      text,
    },
  });
}

export async function deleteOwnedComment(commentId: string, userId: string) {
  const comment = await getOwnedComment(commentId, userId);

  await prisma.comment.delete({
    where: {
      id: comment.id,
    },
  });
}

async function getOwnedComment(commentId: string, userId: string) {
  const comment = await prisma.comment.findUnique({
    where: {
      id: commentId,
    },
  });

  if (!comment) {
    throw new HttpError(404, "Comment not found.");
  }

  if (comment.authorId !== userId) {
    throw new HttpError(403, "You can only change your own comments.");
  }

  return comment;
}

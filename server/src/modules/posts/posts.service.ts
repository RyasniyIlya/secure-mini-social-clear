import { randomUUID } from "node:crypto";
import type { z } from "zod";
import { prisma } from "../../prisma";
import { HttpError } from "../../lib/errors";
import { createPostSchema } from "./posts.schemas";

type CreatePostInput = z.infer<typeof createPostSchema>;

export async function createPost(input: CreatePostInput, authorId: string) {
  const basePost = {
    id: randomUUID(),
    authorId,
  };

  if (input.type === "text") {
    return prisma.post.create({
      data: {
        ...basePost,
        type: "text",
        content: input.content,
      },
    });
  }

  if (input.type === "image") {
    return prisma.post.create({
      data: {
        ...basePost,
        type: "image",
        imageUrl: input.imageUrl,
        caption: input.caption || null,
      },
    });
  }

  return prisma.post.create({
    data: {
      ...basePost,
      type: "poll",
      question: input.question,
      options: input.options,
    },
  });
}

export async function updateOwnedPost(
  postId: string,
  userId: string,
  input: CreatePostInput
) {
  const post = await getOwnedPost(postId, userId);
  const cleanData = {
    type: input.type,
    content: null,
    imageUrl: null,
    caption: null,
    question: null,
    options: [] as string[],
  };

  return prisma.post.update({
    where: {
      id: post.id,
    },
    data:
      input.type === "text"
        ? {
            ...cleanData,
            type: "text",
            content: input.content,
          }
        : input.type === "image"
        ? {
            ...cleanData,
            type: "image",
            imageUrl: input.imageUrl,
            caption: input.caption ?? null,
          }
        : {
            ...cleanData,
            type: "poll",
            question: input.question,
            options: input.options,
          },
  });
}

export async function deleteOwnedPost(postId: string, userId: string) {
  const post = await getOwnedPost(postId, userId);

  await prisma.post.delete({
    where: {
      id: post.id,
    },
  });
}

export async function getOwnedPost(postId: string, userId: string) {
  const post = await prisma.post.findUnique({
    where: {
      id: postId,
    },
  });

  if (!post) {
    throw new HttpError(404, "Post not found.");
  }

  if (post.authorId !== userId) {
    throw new HttpError(403, "You can only change your own posts.");
  }

  return post;
}

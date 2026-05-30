import { z } from "zod";

const textPostSchema = z.object({
  type: z.literal("text"),
  content: z.string().trim().min(1).max(600),
});

const imagePostSchema = z.object({
  type: z.literal("image"),
  imageUrl: z
    .string()
    .trim()
    .url()
    .refine(
      (value) => value.startsWith("http://") || value.startsWith("https://"),
      {
        message: "Image URL must use http or https.",
      }
    ),
  caption: z.string().trim().max(160).optional(),
});

const pollPostSchema = z.object({
  type: z.literal("poll"),
  question: z.string().trim().min(1).max(180),
  options: z.array(z.string().trim().min(1).max(80)).min(2).max(6),
});

export const createPostSchema = z.discriminatedUnion("type", [
  textPostSchema,
  imagePostSchema,
  pollPostSchema,
]);

export const updatePostSchema = createPostSchema;

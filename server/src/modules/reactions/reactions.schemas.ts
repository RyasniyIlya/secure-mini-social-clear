import { z } from "zod";

export const toggleReactionSchema = z.object({
  postId: z.string().min(1),
  type: z.enum(["like", "love", "fire", "sad"]),
});

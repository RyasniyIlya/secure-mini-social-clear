import { z } from "zod";

export const votePollSchema = z.object({
  postId: z.string().trim().min(1),
  optionIndex: z.number().int().min(0).max(5),
});

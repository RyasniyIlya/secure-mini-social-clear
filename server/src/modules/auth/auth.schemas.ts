import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(60),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3)
    .max(24)
    .regex(/^[a-z0-9_]+$/, "Use latin letters, numbers or underscore."),
  password: z.string().min(8).max(72),
  avatarUrl: z.string().trim().url().optional().or(z.literal("")),
});

export const loginSchema = z.object({
  username: z.string().trim().toLowerCase().min(3).max(24),
  password: z.string().min(1).max(72),
});

import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required."),
  CLIENT_URL: z.string().url().default("http://localhost:5173"),
  RENDER: z.string().optional(),
  COOKIE_DOMAIN: z.string().optional(),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error("Invalid server environment variables:", parsedEnv.error.flatten().fieldErrors);
  throw new Error("Invalid server environment variables.");
}

export const env = parsedEnv.data;

export function isProduction() {
  return env.NODE_ENV === "production";
}

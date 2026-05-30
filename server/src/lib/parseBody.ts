import type { z } from "zod";
import { HttpError } from "./errors";

export function parseBody<T>(schema: z.ZodType<T>, body: unknown): T {
  const parsed = schema.safeParse(body);

  if (!parsed.success) {
    throw new HttpError(400, "Invalid request payload.", parsed.error.issues);
  }

  return parsed.data;
}

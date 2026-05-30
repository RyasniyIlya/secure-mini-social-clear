import cors from "cors";
import express from "express";
import { env } from "./config/env";
import { authRouter } from "./modules/auth/auth.routes";
import { commentsRouter } from "./modules/comments/comments.routes";
import { demoRouter } from "./modules/demo/demo.routes";
import { feedRouter } from "./modules/feed/feed.routes";
import { postsRouter } from "./modules/posts/posts.routes";
import { reactionsRouter } from "./modules/reactions/reactions.routes";
import { pollVotesRouter } from "./modules/pollVotes/pollVotes.routes";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";
import { createRateLimiter } from "./middleware/rateLimit";
import { securityHeaders } from "./middleware/securityHeaders";
import { verifyCsrfToken } from "./middleware/csrf";
import { HttpError } from "./lib/errors";

export const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5174",
  env.CLIENT_URL,
].filter(Boolean);

app.disable("x-powered-by");
app.use(securityHeaders);
app.use(createRateLimiter({ windowMs: 60_000, max: 120 }));

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || isAllowedOrigin(origin)) {
        callback(null, true);
        return;
      }

      callback(new HttpError(403, `CORS blocked for origin: ${origin}`));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "X-CSRF-Token"],
  })
);

app.use(express.json({ limit: "50kb" }));
app.use(verifyCsrfToken);

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "secure-mini-social-api",
    database: "postgresql",
  });
});

app.use("/api/auth", authRouter);
app.use("/api/feed", feedRouter);
app.use("/api/posts", postsRouter);
app.use("/api/comments", commentsRouter);
app.use("/api/reactions", reactionsRouter);
app.use("/api/poll-votes", pollVotesRouter);
app.use("/api", demoRouter);

app.use(notFoundHandler);
app.use(errorHandler);

function isAllowedOrigin(origin: string) {
  if (allowedOrigins.includes(origin)) {
    return true;
  }

  if (env.NODE_ENV === "production") {
    return false;
  }

  return /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin);
}

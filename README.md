# Secure MiniSocial

Secure MiniSocial is a fullstack mini social network built with React, TypeScript, Vite, Tailwind CSS, Express, Prisma and PostgreSQL.

The project is structured as a portfolio-grade secure web app: typed frontend, modular backend, cookie sessions, CSRF protection, Zod validation, Prisma migrations and backend security tests.

## Tech Stack

### Frontend

- React 19
- TypeScript
- Vite
- Tailwind CSS
- Custom hooks for feed state and server mutations

### Backend

- Node.js
- Express
- TypeScript
- Zod
- PostgreSQL
- Prisma ORM
- HttpOnly cookie sessions
- CSRF protection
- CORS allowlist
- Rate limiting
- Backend security tests
- Docker Compose for local PostgreSQL

## Features

- Register and log in users
- HttpOnly cookie-based sessions
- CSRF protection for unsafe requests
- Responsive social feed UI
- Text, image and poll posts
- Persistent poll voting saved in PostgreSQL
- Vote results with percentages and selected option state
- Create and delete own posts
- Add and delete own comments
- Like / unlike posts
- One reaction per user per post
- API-level feed pagination support through `limit` and `cursor`
- Role-protected demo reset endpoint
- Backend-side request validation with Zod
- Ownership checks for protected mutations
- Basic security headers
- Frontend request timeout, retry and error handling

## Project Structure

```txt
secure-mini-social/
  server/
    prisma/
      migrations/
      schema.prisma
      seed.ts

    src/
      app.ts
      server.ts
      index.ts

      config/
        env.ts

      lib/
        cookies.ts
        errors.ts
        parseBody.ts
        password.ts
        user.ts

      middleware/
        auth.ts
        csrf.ts
        errorHandler.ts
        rateLimit.ts
        securityHeaders.ts

      modules/
        auth/
          auth.routes.ts
          auth.schemas.ts
          auth.service.ts
        comments/
        demo/
        feed/
        posts/
        pollVotes/
        reactions/

      mockData.ts
      prisma.ts
      security.test.ts
      types.ts

  src/
    api/
      socialApi.ts

    hooks/
      useFeed.ts

    components/
      AuthPanel.tsx
      CommentList.tsx
      CreatePostForm.tsx
      Feed.tsx
      PostCard.tsx

    types/
    utils/
    App.tsx
    main.tsx
    index.css
```

## Environment

Frontend local `.env`:

```txt
VITE_API_URL=http://localhost:4000/api
VITE_API_FALLBACK_URLS=
```

Frontend production env, for example in Vercel:

```txt
VITE_API_URL=https://your-backend.example.com/api
VITE_API_FALLBACK_URLS=
```

Backend `server/.env` for local Docker PostgreSQL:

```txt
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/secure_mini_social?schema=public"
CLIENT_URL="http://localhost:5173"
NODE_ENV="development"
PORT=4000
```

Backend `server/.env` for Render or another hosted backend:

```txt
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DATABASE"
CLIENT_URL="https://your-frontend.example.com"
NODE_ENV="production"
PORT=4000
```

Never commit real `.env` files. Use `.env.example` files as templates only.

For same-origin deployment, you can use a hosting rewrite/proxy and set `VITE_API_URL=/api`. See `vercel.example.json` for a placeholder rewrite configuration. Do not commit real production credentials or private database URLs.

## How to Run Locally

Install frontend dependencies from the project root:

```bash
npm install
npm run dev
```

Run PostgreSQL locally:

```bash
docker compose up -d
```

Install backend dependencies and apply migrations:

```bash
cd server
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

Frontend runs on:

```txt
http://localhost:5173
```

Backend API runs on:

```txt
http://localhost:4000
```

Health check:

```txt
http://localhost:4000/api/health
```

Feed endpoint:

```txt
http://localhost:4000/api/feed
```

Poll vote endpoint:

```txt
POST http://localhost:4000/api/poll-votes
{ "postId": "p3", "optionIndex": 1 }
```

API pagination example:

```txt
http://localhost:4000/api/feed?limit=20&cursor=POST_ID
```

## Build

Frontend:

```bash
npm run build
```

Backend:

```bash
cd server
npm run build
```

The backend build runs `prisma generate` before TypeScript compilation, so the build does not depend on a manual Prisma step.

Backend security tests:

```bash
cd server
npm test
```

The backend test script runs `prisma generate` before executing the security tests, so it is safe to run after a clean `npm ci`.

Production migration command:

```bash
cd server
npm run db:deploy
```

## Public Repository Checklist

Before pushing this project to a public GitHub repository, initialize Git inside this project folder only. Do not initialize or push from a parent coursework/workspace directory.

```bash
git init
git add .
git commit -m "initial commit: secure mini social app"
```

The repository intentionally excludes real `.env` files, build output and installed dependencies. Commit only source files, lockfiles, examples and configuration templates.

## Deployment Notes

For Vercel frontend:

```txt
Build command: npm run build
Output directory: dist
Environment: VITE_API_URL=https://your-backend.example.com/api
```

For Render backend:

```txt
Build command: npm ci && npm run build && npm run db:deploy
Start command: npm start
Environment: DATABASE_URL, CLIENT_URL, NODE_ENV=production
```

## Security Notes

Current security-related practices:

- User-generated text is rendered through React escaping.
- The project does not use `dangerouslySetInnerHTML`.
- Backend validates auth, post, comment, poll vote and reaction payloads with Zod.
- Passwords are hashed with `scrypt`.
- Session tokens are stored in HttpOnly cookies.
- Session token hashes are stored in PostgreSQL.
- Unsafe requests require a CSRF token.
- CORS is restricted to configured frontend origins.
- Auth routes have a stricter rate limit.
- Backend checks ownership before deleting posts and comments.
- Demo reset is available only to `admin` users.
- The rate limiter is in-memory and suitable for a demo or single-instance deployment. A Redis-backed limiter is recommended for multi-instance production.

## What This Project Demonstrates

- Fullstack TypeScript development
- Secure authentication basics
- Prisma schema and migrations
- Layered Express architecture
- DTO validation with Zod
- Protected mutations, poll voting and ownership checks
- Frontend API abstraction and custom hooks
- Deployment-aware configuration

## Future Improvements

- Shared frontend/backend schemas package
- OpenAPI or tRPC contract
- Redis-backed rate limiting
- CI pipeline for frontend build, backend build and backend tests
- Audit logs for sensitive actions
- Refresh-token rotation or session management UI
- More complete role-based access control

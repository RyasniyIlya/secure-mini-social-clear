import { PrismaClient } from "@prisma/client";
import { randomBytes, scrypt as scryptCallback } from "node:crypto";
import { promisify } from "node:util";

const prisma = new PrismaClient();
const scrypt = promisify(scryptCallback);

async function main() {
  const passwordHash = await hashPassword("demo-password-123");

  await prisma.session.deleteMany();
  await prisma.pollVote.deleteMany();
  await prisma.reaction.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.post.deleteMany();
  await prisma.user.deleteMany();

  await prisma.user.createMany({
    data: [
      {
        id: "u1",
        name: "Demo Admin",
        username: "admin",
        passwordHash,
        role: "admin",
        isOnline: true,
      },
      {
        id: "u2",
        name: "Demo Member",
        username: "member",
        passwordHash,
        role: "manager",
        avatarUrl: "https://i.pravatar.cc/150?img=12",
        isOnline: false,
      },
      {
        id: "u3",
        name: "Demo Moderator",
        username: "moderator",
        passwordHash,
        role: "moderator",
        avatarUrl: "https://i.pravatar.cc/150?img=32",
        isOnline: true,
      },
    ],
  });

  await prisma.post.createMany({
    data: [
      {
        id: "p1",
        type: "text",
        authorId: "u1",
        content:
          "Сегодня разбираю TypeScript на практике. Начинаю с union types, generics и type guards.",
        createdAt: new Date("2026-05-08T10:30:00.000Z"),
      },
      {
        id: "p2",
        type: "image",
        authorId: "u2",
        imageUrl:
          "https://images.unsplash.com/photo-1497366754035-f200968a6e72?q=80&w=1200&auto=format&fit=crop",
        caption: "Рабочее место на сегодня.",
        createdAt: new Date("2026-05-08T11:20:00.000Z"),
      },
      {
        id: "p3",
        type: "poll",
        authorId: "u3",
        question: "Что учить дальше после базы TypeScript?",
        options: ["React Router", "Redux Toolkit", "Node.js", "TanStack Query"],
        createdAt: new Date("2026-05-08T12:00:00.000Z"),
      },
    ],
  });

  await prisma.comment.createMany({
    data: [
      {
        id: "c1",
        postId: "p1",
        authorId: "u2",
        text: "Хорошая тема. Generics сначала кажутся сложными, но потом становятся логичными.",
        createdAt: new Date("2026-05-08T10:45:00.000Z"),
      },
      {
        id: "c2",
        postId: "p1",
        authorId: "u3",
        text: "Главное — не использовать any без причины.",
        createdAt: new Date("2026-05-08T10:50:00.000Z"),
      },
      {
        id: "c3",
        postId: "p3",
        authorId: "u1",
        text: "Я бы выбрал React Router, потом уже Redux Toolkit.",
        createdAt: new Date("2026-05-08T12:15:00.000Z"),
      },
    ],
  });

  await prisma.reaction.createMany({
    data: [
      {
        id: "r1",
        postId: "p1",
        userId: "u2",
        type: "like",
      },
      {
        id: "r2",
        postId: "p1",
        userId: "u3",
        type: "fire",
      },
      {
        id: "r3",
        postId: "p2",
        userId: "u1",
        type: "love",
      },
      {
        id: "r4",
        postId: "p3",
        userId: "u1",
        type: "like",
      },
      {
        id: "r5",
        postId: "p3",
        userId: "u2",
        type: "sad",
      },
    ],
  });

  await prisma.pollVote.createMany({
    data: [
      {
        id: "pv1",
        postId: "p3",
        userId: "u1",
        optionIndex: 0,
        createdAt: new Date("2026-05-08T12:18:00.000Z"),
        updatedAt: new Date("2026-05-08T12:18:00.000Z"),
      },
      {
        id: "pv2",
        postId: "p3",
        userId: "u2",
        optionIndex: 2,
        createdAt: new Date("2026-05-08T12:22:00.000Z"),
        updatedAt: new Date("2026-05-08T12:22:00.000Z"),
      },
    ],
  });
}

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const key = (await scrypt(password, salt, 64)) as Buffer;

  return `scrypt$${salt}$${key.toString("hex")}`;
}

main()
  .then(async () => {
    await prisma.$disconnect();
    console.log("Database seeded successfully.");
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });

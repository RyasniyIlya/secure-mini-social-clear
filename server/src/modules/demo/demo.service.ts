import { prisma } from "../../prisma";
import {
  initialComments,
  initialPosts,
  initialReactions,
  initialPollVotes,
  users as initialUsers,
} from "../../mockData";
import { hashPassword } from "../../lib/password";

export async function resetDemoData() {
  await prisma.session.deleteMany();
  await prisma.pollVote.deleteMany();
  await prisma.reaction.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.post.deleteMany();
  await prisma.user.deleteMany();

  const demoPasswordHash = await hashPassword("demo-password-123");

  await prisma.user.createMany({
    data: initialUsers.map((user) => ({
      ...user,
      passwordHash: demoPasswordHash,
    })),
  });

  await prisma.post.createMany({
    data: initialPosts.map((post) => ({
      ...post,
      createdAt: new Date(post.createdAt),
    })),
  });

  await prisma.comment.createMany({
    data: initialComments.map((comment) => ({
      ...comment,
      createdAt: new Date(comment.createdAt),
    })),
  });

  await prisma.reaction.createMany({
    data: initialReactions,
  });

  await prisma.pollVote.createMany({
    data: initialPollVotes.map((vote) => ({
      ...vote,
      createdAt: new Date(vote.createdAt),
      updatedAt: new Date(vote.updatedAt),
    })),
  });

  return {
    message: "Demo data reset. Please log in again.",
    currentUserId: null,
    users: initialUsers,
    posts: initialPosts,
    comments: initialComments,
    reactions: initialReactions,
    pollVotes: initialPollVotes,
  };
}

export type UserRole = "admin" | "moderator" | "manager" | "guest";

export type User = {
  id: string;
  name: string;
  username: string;
  role: UserRole;
  avatarUrl?: string;
  isOnline: boolean;
};

export type BasePost = {
  id: string;
  authorId: string;
  createdAt: string;
};

export type TextPost = BasePost & {
  type: "text";
  content: string;
};

export type ImagePost = BasePost & {
  type: "image";
  imageUrl: string;
  caption?: string;
};

export type PollPost = BasePost & {
  type: "poll";
  question: string;
  options: string[];
};

export type Post = TextPost | ImagePost | PollPost;

export type PostComment = {
  id: string;
  postId: string;
  authorId: string;
  text: string;
  createdAt: string;
};

export type ReactionType = "like" | "love" | "fire" | "sad";

export type Reaction = {
  id: string;
  postId: string;
  userId: string;
  type: ReactionType;
};

export type PollVote = {
  id: string;
  postId: string;
  userId: string;
  optionIndex: number;
  createdAt: string;
  updatedAt: string;
};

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

export type PostType = Post["type"];

export type CreateTextPostInput = {
  type: "text";
  content: string;
};

export type CreateImagePostInput = {
  type: "image";
  imageUrl: string;
  caption?: string;
};

export type CreatePollPostInput = {
  type: "poll";
  question: string;
  options: string[];
};

export type CreatePostInput =
  | CreateTextPostInput
  | CreateImagePostInput
  | CreatePollPostInput;

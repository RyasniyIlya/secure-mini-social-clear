export type ReactionType = "like" | "love" | "fire" | "sad";

export type Reaction = {
  id: string;
  postId: string;
  userId: string;
  type: ReactionType;
};

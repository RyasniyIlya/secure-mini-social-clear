export type PostComment = {
  id: string;
  postId: string;
  authorId: string;
  text: string;
  createdAt: string;
  parentCommentId?: string;
};

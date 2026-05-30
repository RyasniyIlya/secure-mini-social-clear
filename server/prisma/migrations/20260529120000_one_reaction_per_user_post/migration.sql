-- One user should have at most one reaction per post.
DROP INDEX IF EXISTS "Reaction_postId_userId_type_key";
CREATE UNIQUE INDEX "Reaction_postId_userId_key" ON "Reaction"("postId", "userId");

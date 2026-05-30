import { useState, type FormEvent } from "react";
import type { PollVote, Post, PostComment, User } from "../types";
import { assertNever } from "../utils/assertNever";
import { cleanMultiLineText, SECURITY_LIMITS } from "../utils/validation";
import { CommentList } from "./CommentList";

type PostCardProps = {
  post: Post;
  author?: User;
  comments: PostComment[];
  users: User[];
  reactionsCount: number;
  pollVotes: PollVote[];
  currentUserPollVote?: PollVote;
  isLikedByCurrentUser: boolean;
  currentUserId: string;
  canDelete: boolean;
  onLike: () => void;
  onPollVote: (optionIndex: number) => void;
  onDelete: () => void;
  onDeleteComment: (commentId: string) => void;
  onAddComment: (text: string) => void;
};

export function PostCard({
  post,
  author,
  comments,
  users,
  reactionsCount,
  pollVotes,
  currentUserPollVote,
  isLikedByCurrentUser,
  currentUserId,
  canDelete,
  onLike,
  onPollVote,
  onDelete,
  onDeleteComment,
  onAddComment,
}: PostCardProps) {
  const [commentText, setCommentText] = useState("");

  const formattedDate = new Date(post.createdAt).toLocaleDateString("ru-RU", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  function handleCommentSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const safeText = cleanMultiLineText(
      commentText,
      SECURITY_LIMITS.commentTextMax
    );

    if (!safeText) {
      return;
    }

    onAddComment(safeText);
    setCommentText("");
  }

  return (
    <article className="group overflow-hidden rounded-3xl border border-slate-800/80 bg-slate-900/90 shadow-2xl shadow-slate-950/30 ring-1 ring-white/[0.02] transition hover:border-slate-700 hover:bg-slate-900">
      <div className="h-1 bg-gradient-to-r from-cyan-400/80 via-blue-500/70 to-violet-500/80 opacity-70" />

      <div className="p-4 sm:p-5">
        <header className="flex items-start gap-3 sm:items-center">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-slate-700 to-slate-800 text-sm font-semibold text-white shadow-lg shadow-slate-950/40">
            {author?.avatarUrl ? (
              <img
                src={author.avatarUrl}
                alt={author.name}
                className="h-11 w-11 object-cover"
              />
            ) : (
              <span>{author?.name.slice(0, 1) ?? "?"}</span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate font-semibold text-white">
                {author?.name ?? "Unknown user"}
              </h2>

              <span className="rounded-full border border-slate-700 bg-slate-950/70 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-slate-400">
                {post.type}
              </span>
            </div>

            <p className="truncate text-sm text-slate-400">
              @{author?.username ?? "unknown"} · {formattedDate}
            </p>
          </div>

          {canDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="rounded-full border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-400 transition hover:border-red-700 hover:bg-red-950/40 hover:text-red-300"
            >
              Delete
            </button>
          )}
        </header>

        <div className="mt-5">
          {renderPostContent({
            post,
            pollVotes,
            currentUserPollVote,
            onPollVote,
          })}
        </div>

        <footer className="mt-5 flex flex-col gap-3 border-t border-slate-800 pt-4 text-sm text-slate-400 sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full border border-slate-800 bg-slate-950/70 px-3 py-1">
              {comments.length} comments
            </span>
            <span className="rounded-full border border-slate-800 bg-slate-950/70 px-3 py-1">
              {reactionsCount} reactions
            </span>
            {post.type === "poll" && (
              <span className="rounded-full border border-slate-800 bg-slate-950/70 px-3 py-1">
                {pollVotes.length} votes
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onLike}
            className={
              isLikedByCurrentUser
                ? "rounded-full bg-white px-4 py-2 text-sm font-medium text-slate-950 shadow-lg shadow-white/10 sm:ml-auto"
                : "rounded-full border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:border-slate-500 hover:bg-slate-800 sm:ml-auto"
            }
          >
            {isLikedByCurrentUser ? "Liked" : "Like"}
          </button>
        </footer>

        <section className="mt-5 border-t border-slate-800 pt-4">
          <h3 className="mb-3 text-sm font-semibold text-slate-300">Comments</h3>

          <CommentList
            comments={comments}
            users={users}
            currentUserId={currentUserId}
            onDeleteComment={onDeleteComment}
          />
        </section>

        <form
          onSubmit={handleCommentSubmit}
          className="mt-4 flex flex-col gap-2 border-t border-slate-800 pt-4 sm:flex-row"
        >
          <input
            value={commentText}
            onChange={(event) => setCommentText(event.target.value)}
            placeholder="Write a comment..."
            maxLength={SECURITY_LIMITS.commentTextMax}
            className="min-w-0 flex-1 rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-2 text-sm text-slate-200 outline-none transition placeholder:text-slate-600 focus:border-cyan-500/70 focus:ring-2 focus:ring-cyan-500/10"
          />

          <button
            type="submit"
            disabled={!commentText.trim()}
            className="rounded-2xl bg-white px-4 py-2 text-sm font-medium text-slate-950 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Send
          </button>
        </form>
      </div>
    </article>
  );
}

type RenderPostContentOptions = {
  post: Post;
  pollVotes: PollVote[];
  currentUserPollVote?: PollVote;
  onPollVote: (optionIndex: number) => void;
};

function renderPostContent({
  post,
  pollVotes,
  currentUserPollVote,
  onPollVote,
}: RenderPostContentOptions) {
  switch (post.type) {
    case "text":
      return (
        <p className="whitespace-pre-line rounded-2xl bg-slate-950/40 p-4 leading-7 text-slate-200">
          {post.content}
        </p>
      );

    case "image":
      return (
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/50">
          <img
            src={post.imageUrl}
            alt={post.caption ?? "Post image"}
            className="max-h-72 w-full object-cover sm:max-h-[420px]"
          />

          {post.caption && (
            <p className="border-t border-slate-800 px-4 py-3 text-slate-200">
              {post.caption}
            </p>
          )}
        </div>
      );

    case "poll":
      return (
        <PollContent
          post={post}
          votes={pollVotes}
          currentUserVote={currentUserPollVote}
          onVote={onPollVote}
        />
      );

    default:
      return assertNever(post);
  }
}

type PollContentProps = {
  post: Extract<Post, { type: "poll" }>;
  votes: PollVote[];
  currentUserVote?: PollVote;
  onVote: (optionIndex: number) => void;
};

function PollContent({ post, votes, currentUserVote, onVote }: PollContentProps) {
  const totalVotes = votes.length;
  const votesByOption = post.options.map(
    (_, optionIndex) =>
      votes.filter((vote) => vote.optionIndex === optionIndex).length
  );

  return (
    <div className="rounded-3xl border border-cyan-500/20 bg-gradient-to-br from-slate-950 via-slate-950 to-cyan-950/20 p-4 shadow-inner shadow-cyan-950/10">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300/80">
            Live poll
          </p>
          <h3 className="mt-2 text-lg font-semibold leading-7 text-white">
            {post.question}
          </h3>
        </div>

        <span className="w-fit rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-medium text-cyan-100">
          {totalVotes} votes
        </span>
      </div>

      <div className="mt-4 space-y-2.5">
        {post.options.map((option, optionIndex) => {
          const optionVotes = votesByOption[optionIndex] ?? 0;
          const percent = totalVotes === 0 ? 0 : Math.round((optionVotes / totalVotes) * 100);
          const isSelected = currentUserVote?.optionIndex === optionIndex;

          return (
            <button
              key={`${post.id}-${option}`}
              type="button"
              onClick={() => onVote(optionIndex)}
              className={
                isSelected
                  ? "relative w-full overflow-hidden rounded-2xl border border-cyan-300/70 bg-cyan-400/10 px-4 py-3 text-left shadow-lg shadow-cyan-950/30"
                  : "relative w-full overflow-hidden rounded-2xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-left transition hover:border-cyan-500/70 hover:bg-slate-800/80"
              }
            >
              <span
                className="absolute inset-y-0 left-0 bg-cyan-400/15 transition-all duration-300"
                style={{ width: `${percent}%` }}
                aria-hidden="true"
              />

              <span className="relative flex items-center justify-between gap-3">
                <span className="font-medium text-slate-100">
                  {option}
                  {isSelected && (
                    <span className="ml-2 text-xs font-semibold text-cyan-200">
                      your vote
                    </span>
                  )}
                </span>

                <span className="shrink-0 text-sm font-semibold text-slate-200">
                  {percent}% · {optionVotes}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <p className="mt-3 text-xs leading-5 text-slate-500">
        Your choice is saved on the backend. Click another option to change it.
      </p>
    </div>
  );
}

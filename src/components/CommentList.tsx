import type { PostComment, User } from "../types";
import { getById } from "../utils/collection";

type CommentListProps = {
  comments: PostComment[];
  users: User[];
  currentUserId: string;
  onDeleteComment: (commentId: string) => void;
};

export function CommentList({
  comments,
  users,
  currentUserId,
  onDeleteComment,
}: CommentListProps) {
  if (comments.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-slate-800 bg-slate-950 px-4 py-3 text-sm text-slate-500">
        No comments yet.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {comments.map((comment) => {
        const author = getById<User>(users, comment.authorId);
        const canDelete = comment.authorId === currentUserId;

        return (
          <article
            key={comment.id}
            className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-3"
          >
            <header className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-200">
                  {author?.name ?? "Unknown user"}
                </p>

                <p className="truncate text-xs text-slate-500">
                  @{author?.username ?? "unknown"}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <time className="shrink-0 text-xs text-slate-600">
                  {new Date(comment.createdAt).toLocaleDateString("ru-RU", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </time>

                {canDelete && (
                  <button
                    type="button"
                    onClick={() => onDeleteComment(comment.id)}
                    className="rounded-full border border-slate-800 px-2 py-1 text-xs text-slate-500 transition hover:border-red-700 hover:text-red-300"
                  >
                    Delete
                  </button>
                )}
              </div>
            </header>

            <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-300">
              {comment.text}
            </p>
          </article>
        );
      })}
    </div>
  );
}

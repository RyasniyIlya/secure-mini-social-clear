import type { PostType, User } from "../types";
import { useFeed, type FeedFilter } from "../hooks/useFeed";
import { filterByKey, getById } from "../utils/collection";
import { CreatePostForm } from "./CreatePostForm";
import { PostCard } from "./PostCard";

type FeedProps = {
  currentUser: User;
  onLogout: (message?: string) => void;
};

const filterOptions: { value: FeedFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "text" satisfies PostType, label: "Text" },
  { value: "image" satisfies PostType, label: "Image" },
  { value: "poll" satisfies PostType, label: "Poll" },
];

export function Feed({ currentUser, onLogout }: FeedProps) {
  const feed = useFeed({ currentUser, onUnauthorized: onLogout });

  if (feed.isLoading) {
    return (
      <section className="mx-auto max-w-5xl rounded-3xl border border-slate-800 bg-slate-900/80 p-5 text-sm text-slate-400 shadow-2xl shadow-slate-950/40">
        Loading feed from server...
      </section>
    );
  }

  return (
    <section className="mx-auto grid max-w-5xl gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
      <div className="flex flex-col gap-4 sm:gap-5">
        {feed.errorMessage && (
          <div className="rounded-2xl border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-200">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p>{feed.errorMessage}</p>

              <button
                type="button"
                onClick={feed.loadFeed}
                className="rounded-xl bg-white px-3 py-1.5 text-xs font-medium text-slate-950 transition hover:bg-slate-200"
              >
                Try again
              </button>
            </div>
          </div>
        )}

        <CreatePostForm onCreatePost={feed.createPost} />

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3 sm:p-4">
          <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-medium text-slate-400">Filter posts</p>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={feed.loadFeed}
                disabled={feed.isRefreshing}
                className="rounded-full border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-400 transition hover:border-cyan-700 hover:bg-cyan-950/30 hover:text-cyan-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {feed.isRefreshing ? "Refreshing..." : "Refresh"}
              </button>

              <button
                type="button"
                onClick={feed.resetDemo}
                className="rounded-full border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-400 transition hover:border-slate-500 hover:bg-slate-800 hover:text-slate-200"
              >
                Reset demo data
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            {filterOptions.map((option) => {
              const isActive = feed.selectedType === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => feed.setSelectedType(option.value)}
                  className={
                    isActive
                      ? "w-full rounded-full bg-white px-4 py-2 text-sm font-medium text-slate-950 sm:w-auto"
                      : "w-full rounded-full border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:border-slate-500 hover:bg-slate-800 sm:w-auto"
                  }
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {feed.visiblePosts.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 text-sm text-slate-400">
            No posts for this filter yet.
          </div>
        ) : (
          feed.visiblePosts.map((post) => {
            const author = getById<User>(feed.users, post.authorId);
            const postComments = filterByKey(feed.comments, "postId", post.id);
            const postReactions = filterByKey(feed.reactions, "postId", post.id);
            const postPollVotes = filterByKey(feed.pollVotes, "postId", post.id);
            const currentUserPollVote = postPollVotes.find(
              (vote) => vote.userId === feed.currentUserId
            );
            const isLikedByCurrentUser = postReactions.some(
              (reaction) =>
                reaction.userId === feed.currentUserId && reaction.type === "like"
            );

            return (
              <PostCard
                key={post.id}
                post={post}
                author={author}
                comments={postComments}
                users={feed.users}
                reactionsCount={postReactions.length}
                pollVotes={postPollVotes}
                currentUserPollVote={currentUserPollVote}
                isLikedByCurrentUser={isLikedByCurrentUser}
                currentUserId={feed.currentUserId}
                canDelete={post.authorId === feed.currentUserId}
                onLike={() => feed.togglePostLike(post.id)}
                onPollVote={(optionIndex: number) =>
                  feed.voteForPollOption(post.id, optionIndex)
                }
                onDelete={() => feed.removePost(post.id)}
                onDeleteComment={feed.removeComment}
                onAddComment={(text: string) => feed.addComment(post.id, text)}
              />
            );
          })
        )}
      </div>

      <aside className="h-fit rounded-3xl border border-slate-800 bg-slate-900/80 p-4 shadow-2xl shadow-slate-950/30">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
          System status
        </p>

        <div className="mt-4 space-y-3 text-sm">
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-3">
            <p className="text-slate-500">Session</p>
            <p className="mt-1 font-medium text-emerald-300">Authenticated</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-3">
            <p className="text-slate-500">Posts loaded</p>
            <p className="mt-1 font-medium text-white">{feed.posts.length}</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-3">
            <p className="text-slate-500">Poll votes</p>
            <p className="mt-1 font-medium text-white">{feed.pollVotes.length}</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-3">
            <p className="text-slate-500">Error handling</p>
            <p className="mt-1 text-slate-300">Timeouts, retry, status codes</p>
          </div>
        </div>
      </aside>
    </section>
  );
}

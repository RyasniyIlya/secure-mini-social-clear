import { useEffect, useMemo, useState } from "react";
import {
  ApiError,
  createComment,
  createPost,
  deleteComment,
  deletePost,
  getErrorMessage,
  getFeed,
  resetDemoData,
  toggleReaction,
  voteInPoll,
} from "../api/socialApi";
import type {
  CreatePostInput,
  PollVote,
  Post,
  PostComment,
  Reaction,
  User,
} from "../types";
import { filterByKey } from "../utils/collection";

export type FeedFilter = "all" | Post["type"];

type UseFeedOptions = {
  currentUser: User;
  onUnauthorized: (message: string) => void;
};

export function useFeed({ currentUser, onUnauthorized }: UseFeedOptions) {
  const [selectedType, setSelectedType] = useState<FeedFilter>("all");
  const [currentUserId, setCurrentUserId] = useState(currentUser.id);
  const [users, setUsers] = useState<User[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [comments, setComments] = useState<PostComment[]>([]);
  const [reactions, setReactions] = useState<Reaction[]>([]);
  const [pollVotes, setPollVotes] = useState<PollVote[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    void loadFeed();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const visiblePosts = useMemo(
    () => (selectedType === "all" ? posts : filterByKey(posts, "type", selectedType)),
    [posts, selectedType]
  );

  async function loadFeed() {
    try {
      setIsRefreshing(true);
      setErrorMessage(null);

      const feed = await getFeed();

      setCurrentUserId(feed.currentUserId);
      setUsers(feed.users);
      setPosts(feed.posts);
      setComments(feed.comments);
      setReactions(feed.reactions);
      setPollVotes(feed.pollVotes);
    } catch (error) {
      handleRequestError(error, "Failed to load feed.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }

  async function createPostAndPrepend(input: CreatePostInput) {
    try {
      setErrorMessage(null);
      const newPost = await createPost(input);

      setPosts((currentPosts) => [newPost, ...currentPosts]);
      setSelectedType("all");
    } catch (error) {
      handleRequestError(error, "Failed to create post.");
    }
  }

  async function addComment(postId: string, text: string) {
    const trimmedText = text.trim();

    if (!trimmedText) {
      return;
    }

    try {
      setErrorMessage(null);
      const newComment = await createComment({ postId, text: trimmedText });

      setComments((currentComments) => [...currentComments, newComment]);
    } catch (error) {
      handleRequestError(error, "Failed to add comment.");
    }
  }

  async function togglePostLike(postId: string) {
    try {
      setErrorMessage(null);
      const result = await toggleReaction({ postId, type: "like" });

      if (result.action === "removed") {
        setReactions((currentReactions) =>
          currentReactions.filter((reaction) => reaction.id !== result.reaction.id)
        );
        return;
      }

      if (result.action === "updated") {
        setReactions((currentReactions) =>
          currentReactions.map((reaction) =>
            reaction.id === result.reaction.id ? result.reaction : reaction
          )
        );
        return;
      }

      setReactions((currentReactions) => [...currentReactions, result.reaction]);
    } catch (error) {
      handleRequestError(error, "Failed to toggle reaction.");
    }
  }

  async function removePost(postId: string) {
    try {
      setErrorMessage(null);
      await deletePost(postId);

      setPosts((currentPosts) => currentPosts.filter((post) => post.id !== postId));
      setComments((currentComments) =>
        currentComments.filter((comment) => comment.postId !== postId)
      );
      setReactions((currentReactions) =>
        currentReactions.filter((reaction) => reaction.postId !== postId)
      );
      setPollVotes((currentVotes) =>
        currentVotes.filter((vote) => vote.postId !== postId)
      );
    } catch (error) {
      handleRequestError(error, "Failed to delete post.");
    }
  }

  async function removeComment(commentId: string) {
    try {
      setErrorMessage(null);
      await deleteComment(commentId);

      setComments((currentComments) =>
        currentComments.filter((comment) => comment.id !== commentId)
      );
    } catch (error) {
      handleRequestError(error, "Failed to delete comment.");
    }
  }

  async function resetDemo() {
    try {
      setErrorMessage(null);
      const result = await resetDemoData();

      setUsers(result.users);
      setPosts(result.posts);
      setComments(result.comments);
      setReactions(result.reactions);
      setPollVotes(result.pollVotes);
      setSelectedType("all");
      onUnauthorized("Demo data was reset. Please log in again.");
    } catch (error) {
      handleRequestError(error, "Failed to reset demo data.");
    }
  }


  async function voteForPollOption(postId: string, optionIndex: number) {
    try {
      setErrorMessage(null);
      const vote = await voteInPoll({ postId, optionIndex });

      setPollVotes((currentVotes) => {
        const existingVoteIndex = currentVotes.findIndex(
          (currentVote) =>
            currentVote.postId === vote.postId && currentVote.userId === vote.userId
        );

        if (existingVoteIndex === -1) {
          return [...currentVotes, vote];
        }

        return currentVotes.map((currentVote, index) =>
          index === existingVoteIndex ? vote : currentVote
        );
      });
    } catch (error) {
      handleRequestError(error, "Failed to save poll vote.");
    }
  }

  function handleRequestError(error: unknown, fallbackMessage: string) {
    if (error instanceof ApiError && error.status === 401) {
      onUnauthorized("Your session expired. Please register or log in again.");
      return;
    }

    setErrorMessage(
      error instanceof ApiError ? getErrorMessage(error) : fallbackMessage
    );
  }

  return {
    comments,
    currentUserId,
    errorMessage,
    isLoading,
    isRefreshing,
    reactions,
    pollVotes,
    selectedType,
    setSelectedType,
    users,
    posts,
    visiblePosts,
    addComment,
    createPost: createPostAndPrepend,
    loadFeed,
    removeComment,
    removePost,
    resetDemo,
    togglePostLike,
    voteForPollOption,
  };
}

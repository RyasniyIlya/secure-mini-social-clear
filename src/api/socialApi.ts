import type {
  CreatePostInput,
  Post,
  PostComment,
  PollVote,
  Reaction,
  ReactionType,
  User,
} from "../types";

const API_URLS = getApiUrls();
const REQUEST_TIMEOUT_MS = 8_000;
const GET_RETRY_ATTEMPTS = 3;
const UNSAFE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

let csrfToken: string | null = null;
let activeApiUrl = API_URLS[0];

export class ApiError extends Error {
  status: number;
  isTimeout: boolean;

  constructor(message: string, status = 0, isTimeout = false) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.isTimeout = isTimeout;
  }
}

export type AuthResponse = {
  user: User;
};

export type FeedResponse = {
  currentUserId: string;
  users: User[];
  posts: Post[];
  comments: PostComment[];
  reactions: Reaction[];
  pollVotes: PollVote[];
  nextCursor?: string | null;
};

export type ToggleReactionResponse = {
  action: "added" | "removed" | "updated";
  reaction: Reaction;
};

export type ResetDemoResponse = {
  message: string;
  currentUserId: string | null;
  users: User[];
  posts: Post[];
  comments: PostComment[];
  reactions: Reaction[];
  pollVotes: PollVote[];
  nextCursor?: string | null;
};

export function getErrorMessage(error: unknown) {
  if (!(error instanceof ApiError)) {
    return "Unexpected error. Please try again.";
  }

  if (error.isTimeout) {
    return "Server took too long to respond. Check the backend and try again.";
  }

  switch (error.status) {
    case 0:
      return "Cannot reach the backend. Check if the server is running.";
    case 400:
      return error.message || "Request data is invalid.";
    case 401:
      return "Your session expired. Please log in again.";
    case 403:
      if (isCsrfError(error)) {
        return "Security token expired. Please try again.";
      }

      return error.message || "You do not have permission for this action.";
    case 404:
      return "Requested data was not found.";
    case 409:
      return error.message || "This username is already taken.";
    case 429:
      return "Too many attempts. Wait a bit and try again.";
    default:
      if (error.status >= 500) {
        return "Backend error. Please try again later.";
      }

      return error.message || "Request failed. Please try again.";
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const method = options?.method?.toUpperCase() ?? "GET";
  const isUnsafeRequest = UNSAFE_METHODS.has(method);
  const maxAttempts = isUnsafeRequest
    ? API_URLS.length + 1
    : Math.max(GET_RETRY_ATTEMPTS, API_URLS.length);
  let didRefreshCsrf = false;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      return await requestOnce<T>(activeApiUrl, path, options);
    } catch (error) {
      lastError = error;

      if (isUnsafeRequest && isCsrfError(error) && !didRefreshCsrf) {
        didRefreshCsrf = true;
        csrfToken = null;
        await getCsrfToken();
        continue;
      }

      if (shouldTryNextApiUrl(error) && switchToNextApiUrl()) {
        csrfToken = null;
        continue;
      }

      if (!shouldRetry(error, isUnsafeRequest, attempt, maxAttempts)) {
        throw error;
      }

      await delay(250 * attempt);
    }
  }

  throw lastError;
}

async function requestOnce<T>(
  baseUrl: string,
  path: string,
  options?: RequestInit
): Promise<T> {
  const method = options?.method?.toUpperCase() ?? "GET";
  const isUnsafeRequest = UNSAFE_METHODS.has(method);
  const headers = new Headers(options?.headers);
  const controller = new AbortController();
  const timeoutId = window.setTimeout(
    () => controller.abort(),
    REQUEST_TIMEOUT_MS
  );

  if (isUnsafeRequest) {
    headers.set("X-CSRF-Token", await getCsrfToken());
  }

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      ...options,
      headers,
      credentials: "include",
      signal: controller.signal,
    });

    return await parseResponse<T>(response);
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiError("Request timeout.", 0, true);
    }

    throw new ApiError("Network request failed.", 0);
  } finally {
    window.clearTimeout(timeoutId);
  }
}

async function parseResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const errorBody = await response.json().catch(() => null);
    const message =
      errorBody && typeof errorBody.message === "string"
        ? errorBody.message
        : `Request failed with status ${response.status}`;

    throw new ApiError(message, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json().catch(() => {
    throw new ApiError("Invalid JSON response.", response.status);
  }) as Promise<T>;
}

function shouldRetry(
  error: unknown,
  isUnsafeRequest: boolean,
  attempt: number,
  maxAttempts: number
) {
  if (isUnsafeRequest || attempt >= maxAttempts) {
    return false;
  }

  if (!(error instanceof ApiError)) {
    return false;
  }

  return error.isTimeout || error.status === 0 || error.status >= 500;
}

function shouldTryNextApiUrl(error: unknown) {
  return (
    error instanceof ApiError &&
    (error.isTimeout || error.status === 0 || error.status >= 500)
  );
}

function switchToNextApiUrl() {
  const currentIndex = API_URLS.indexOf(activeApiUrl);
  const nextApiUrl = API_URLS[currentIndex + 1];

  if (!nextApiUrl) {
    return false;
  }

  activeApiUrl = nextApiUrl;
  return true;
}

function isCsrfError(error: unknown) {
  return (
    error instanceof ApiError &&
    error.status === 403 &&
    error.message.toLowerCase().includes("csrf")
  );
}

async function getCsrfToken() {
  if (csrfToken) {
    return csrfToken;
  }

  const result = await request<{ csrfToken: string }>("/auth/csrf");
  csrfToken = result.csrfToken;

  return csrfToken;
}

function getApiUrls() {
  const envApiUrl = import.meta.env.VITE_API_URL?.trim();
  const isDevelopment = import.meta.env.DEV;
  const localApiUrls = isDevelopment
    ? ["http://localhost:4000/api", "http://127.0.0.1:4000/api"]
    : [];
  const envFallbackUrls =
    import.meta.env.VITE_API_FALLBACK_URLS?.split(",")
      .map((url: string) => url.trim())
      .filter(Boolean) ?? [];
  const urls = [envApiUrl, ...envFallbackUrls, ...localApiUrls].filter(
    Boolean
  ) as string[];

  if (urls.length === 0) {
    throw new Error("VITE_API_URL is not configured.");
  }

  return Array.from(new Set(urls.map((url) => url.replace(/\/$/, ""))));
}

function delay(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export function getCurrentUser(): Promise<AuthResponse> {
  return request<AuthResponse>("/auth/me");
}

export function register(input: {
  name: string;
  username: string;
  password: string;
  avatarUrl?: string;
}): Promise<AuthResponse> {
  return request<AuthResponse>("/auth/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });
}

export function login(input: {
  username: string;
  password: string;
}): Promise<AuthResponse> {
  return request<AuthResponse>("/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });
}

export function logout(): Promise<void> {
  return request<void>("/auth/logout", {
    method: "POST",
  });
}

export function getFeed(): Promise<FeedResponse> {
  return request<FeedResponse>("/feed");
}

export function createPost(input: CreatePostInput): Promise<Post> {
  return request<Post>("/posts", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });
}

export function createComment(input: {
  postId: string;
  text: string;
}): Promise<PostComment> {
  return request<PostComment>("/comments", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });
}

export function toggleReaction(input: {
  postId: string;
  type: ReactionType;
}): Promise<ToggleReactionResponse> {
  return request<ToggleReactionResponse>("/reactions/toggle", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });
}


export function voteInPoll(input: {
  postId: string;
  optionIndex: number;
}): Promise<PollVote> {
  return request<PollVote>("/poll-votes", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });
}

export function deletePost(postId: string): Promise<void> {
  return request<void>(`/posts/${postId}`, {
    method: "DELETE",
  });
}

export function deleteComment(commentId: string): Promise<void> {
  return request<void>(`/comments/${commentId}`, {
    method: "DELETE",
  });
}

export function resetDemoData(): Promise<ResetDemoResponse> {
  return request<ResetDemoResponse>("/reset", {
    method: "POST",
  });
}

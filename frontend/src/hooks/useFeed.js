import { useCallback, useEffect, useRef, useState } from "react";
import { addCommentApi, getPostsApi, toggleLikeApi } from "../api/posts";
import { useAuth } from "../context/AuthContext";
import { useSnackbar } from "../context/SnackbarContext";
import { getErrorMessage } from "../utils/getErrorMessage";

const PAGE_LIMIT = 10;

/**
 * Merges incoming posts into the existing list while preserving order
 * and removing duplicate `_id`s (e.g. when a new post shifted pagination offsets).
 */
function mergeUniquePosts(existing, incoming) {
  const seen = new Set(existing.map((post) => post._id));
  const merged = [...existing];

  for (const post of incoming) {
    if (post?._id && !seen.has(post._id)) {
      seen.add(post._id);
      merged.push(post);
    }
  }

  return merged;
}

export function useFeed() {
  const { user, isAuthenticated } = useAuth();
  const { showError } = useSnackbar();

  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [initialLoading, setInitialLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  // Refs prevent duplicate concurrent page fetches (even under React StrictMode or fast scrolling).
  const isFetchingRef = useRef(false);
  const pendingLikeIdsRef = useRef(new Set());
  const postsRef = useRef(posts);

  useEffect(() => {
    postsRef.current = posts;
  }, [posts]);

  const fetchPage = useCallback(async (targetPage, { mode = "initial" } = {}) => {
    if (isFetchingRef.current && mode === "more") return;

    isFetchingRef.current = true;
    setError(null);

    if (mode === "initial") setInitialLoading(true);
    if (mode === "more") setLoadingMore(true);
    if (mode === "refresh") setRefreshing(true);

    try {
      const data = await getPostsApi({ page: targetPage, limit: PAGE_LIMIT });
      const incoming = Array.isArray(data?.posts) ? data.posts : [];

      setPosts((prev) =>
        targetPage === 1 ? incoming : mergeUniquePosts(prev, incoming)
      );
      setPage(data?.page ?? targetPage);
      setHasMore(Boolean(data?.hasMore));
    } catch (err) {
      const message = getErrorMessage(err, "Failed to load posts.");
      if (mode === "more") {
        showError(message);
      } else {
        setError(message);
      }
    } finally {
      isFetchingRef.current = false;
      if (mode === "initial") setInitialLoading(false);
      if (mode === "more") setLoadingMore(false);
      if (mode === "refresh") setRefreshing(false);
    }
  }, [showError]);

  // Refetch page 1 when the viewer logs in or out so `likedByMe` stays accurate.
  useEffect(() => {
    fetchPage(1, { mode: "initial" });
  }, [fetchPage, user?.id]);

  const loadMore = useCallback(() => {
    if (!hasMore || initialLoading || loadingMore || isFetchingRef.current) return;
    fetchPage(page + 1, { mode: "more" });
  }, [fetchPage, hasMore, initialLoading, loadingMore, page]);

  const refresh = useCallback(() => {
    fetchPage(1, { mode: "refresh" });
  }, [fetchPage]);

  const prependPost = useCallback((newPost) => {
    if (!newPost?._id) return;
    setPosts((prev) => [newPost, ...prev.filter((item) => item._id !== newPost._id)]);
  }, []);

  /**
   * Optimistically toggles the current user's like on a post.
   * Reverts immediately on failure and syncs with the authoritative server post on success.
   */
  const toggleLike = useCallback(
    async (postId) => {
      if (!isAuthenticated || !user) return;
      if (pendingLikeIdsRef.current.has(postId)) return;

      const snapshot = postsRef.current.find((item) => item._id === postId);
      if (!snapshot) return;

      pendingLikeIdsRef.current.add(postId);

      const viewerId = String(user.id || user._id || "");
      const currentlyLiked = Boolean(snapshot.likedByMe);
      const nextLiked = !currentlyLiked;

      // Apply immediate optimistic update.
      setPosts((prev) =>
        prev.map((post) => {
          if (post._id !== postId) return post;

          const existingLikes = Array.isArray(post.likes) ? post.likes : [];
          const nextLikes = nextLiked
            ? [
                ...existingLikes.filter((like) => String(like.userId) !== viewerId),
                { userId: viewerId, username: user.username },
              ]
            : existingLikes.filter((like) => String(like.userId) !== viewerId);

          return {
            ...post,
            likedByMe: nextLiked,
            likes: nextLikes,
            likesCount: nextLikes.length,
          };
        })
      );

      try {
        const data = await toggleLikeApi(postId);
        if (data?.post) {
          setPosts((prev) =>
            prev.map((post) => (post._id === postId ? data.post : post))
          );
        }
      } catch (err) {
        // Revert to the pre-toggle snapshot if the API request fails.
        setPosts((prev) =>
          prev.map((post) => (post._id === postId ? snapshot : post))
        );
        showError(getErrorMessage(err, "Could not update like. Please try again."));
      } finally {
        pendingLikeIdsRef.current.delete(postId);
      }
    },
    [isAuthenticated, showError, user]
  );

  const addComment = useCallback(
    async (postId, text) => {
      const data = await addCommentApi(postId, text);
      if (data?.post) {
        setPosts((prev) =>
          prev.map((post) => (post._id === postId ? data.post : post))
        );
      }
      return data?.post;
    },
    []
  );

  return {
    posts,
    hasMore,
    initialLoading,
    loadingMore,
    refreshing,
    error,
    loadMore,
    refresh,
    prependPost,
    toggleLike,
    addComment,
  };
}

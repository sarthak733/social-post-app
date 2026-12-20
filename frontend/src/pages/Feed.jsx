import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CircularProgress,
  Fab,
  Tooltip,
  Typography,
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import DynamicFeedRoundedIcon from "@mui/icons-material/DynamicFeedRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import AppLayout from "../components/AppLayout";
import CreatePost from "../components/CreatePost";
import CreatePostDialog from "../components/CreatePostDialog";
import PostCard from "../components/PostCard";
import PostSkeleton from "../components/PostSkeleton";
import { useAuth } from "../context/AuthContext";
import { useFeed } from "../hooks/useFeed";
import { useInfiniteScroll } from "../hooks/useInfiniteScroll";

export default function Feed() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated } = useAuth();
  const [composeOpen, setComposeOpen] = useState(false);

  const {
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
  } = useFeed();

  // Support deep-linking from other pages' BottomNav Create button (`/?compose=1`).
  useEffect(() => {
    if (searchParams.get("compose") === "1") {
      if (isAuthenticated) {
        setComposeOpen(true);
      } else {
        navigate("/login");
      }
      searchParams.delete("compose");
      setSearchParams(searchParams, { replace: true });
    }
  }, [isAuthenticated, navigate, searchParams, setSearchParams]);

  const sentinelRef = useInfiniteScroll({
    enabled: hasMore && !initialLoading && !error && posts.length > 0,
    isLoading: loadingMore,
    onLoadMore: loadMore,
  });

  const handleOpenCompose = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    setComposeOpen(true);
  };

  return (
    <AppLayout
      title="Social"
      onRefresh={refresh}
      refreshing={refreshing}
      onCreateClick={handleOpenCompose}
    >
      <Box sx={{ display: "flex", flexDirection: "column", gap: 1.75 }}>
        {/* Create Post card (logged in) or Login prompt (guest) */}
        <CreatePost onPostCreated={prependPost} />

        {/* Initial skeleton loaders */}
        {initialLoading && (
          <>
            <PostSkeleton />
            <PostSkeleton withImage />
            <PostSkeleton />
          </>
        )}

        {/* Full-feed network/API error state with Retry */}
        {!initialLoading && error && posts.length === 0 && (
          <Card sx={{ p: 3, textAlign: "center" }}>
            <Alert severity="error" sx={{ mb: 2, textAlign: "left" }}>
              {error}
            </Alert>
            <Button
              variant="contained"
              startIcon={<RefreshRoundedIcon />}
              onClick={refresh}
            >
              Retry
            </Button>
          </Card>
        )}

        {/* Empty state when feed has no posts yet */}
        {!initialLoading && !error && posts.length === 0 && (
          <Card sx={{ p: 4, textAlign: "center" }}>
            <DynamicFeedRoundedIcon sx={{ fontSize: 44, color: "primary.main", mb: 1 }} />
            <Typography variant="h6" color="#FFFFFF" gutterBottom>
              No posts yet
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {isAuthenticated
                ? "Be the first to share something with the community!"
                : "Log in to publish the very first post."}
            </Typography>
          </Card>
        )}

        {/* Posts list */}
        {!initialLoading &&
          posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              onToggleLike={toggleLike}
              onAddComment={addComment}
            />
          ))}

        {/* Infinite scroll sentinel + fallback "Load more" button / end state */}
        {!initialLoading && posts.length > 0 && (
          <Box
            ref={sentinelRef}
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 1.25,
              py: 2,
            }}
          >
            {loadingMore && (
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
                <CircularProgress size={20} color="primary" />
                <Typography variant="body2" color="text.secondary">
                  Loading more posts...
                </Typography>
              </Box>
            )}

            {hasMore && !loadingMore && (
              <Button
                variant="outlined"
                onClick={loadMore}
                sx={{
                  borderColor: "#2B3854",
                  color: "#E2E8F0",
                  px: 3,
                  "&:hover": {
                    borderColor: "primary.main",
                    bgcolor: "rgba(22, 139, 255, 0.12)",
                  },
                }}
              >
                Load more
              </Button>
            )}

            {!hasMore && (
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, py: 0.5 }}>
                <CheckCircleOutlineRoundedIcon sx={{ fontSize: 18, color: "text.disabled" }} />
                <Typography variant="body2" color="text.disabled" fontWeight={500}>
                  You&apos;re all caught up
                </Typography>
              </Box>
            )}
          </Box>
        )}
      </Box>

      {/* Signature floating "+" button mirroring the reference app */}
      <Tooltip title="New post" placement="left">
        <Fab
          aria-label="Create new post"
          onClick={handleOpenCompose}
          size="medium"
          sx={{
            position: "fixed",
            bottom: 80,
            right: { xs: 16, sm: "calc(max(16px, (100vw - 600px) / 2 + 12px))" },
            bgcolor: "rgba(15, 22, 39, 0.92)",
            color: "#168BFF",
            border: "1.5px solid rgba(22, 139, 255, 0.6)",
            backdropFilter: "blur(10px)",
            boxShadow: "0 8px 24px rgba(0, 0, 0, 0.45)",
            "&:hover": {
              bgcolor: "rgba(22, 139, 255, 0.2)",
            },
          }}
        >
          <AddRoundedIcon />
        </Fab>
      </Tooltip>

      <CreatePostDialog
        open={composeOpen}
        onClose={() => setComposeOpen(false)}
        onPostCreated={prependPost}
      />
    </AppLayout>
  );
}

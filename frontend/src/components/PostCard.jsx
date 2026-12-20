import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  ButtonBase,
  Card,
  Divider,
  IconButton,
  Skeleton,
  Typography,
} from "@mui/material";
import FavoriteRoundedIcon from "@mui/icons-material/FavoriteRounded";
import FavoriteBorderRoundedIcon from "@mui/icons-material/FavoriteBorderRounded";
import ChatBubbleOutlineRoundedIcon from "@mui/icons-material/ChatBubbleOutlineRounded";
import ChatBubbleRoundedIcon from "@mui/icons-material/ChatBubbleRounded";
import { useAuth } from "../context/AuthContext";
import { timeAgo } from "../utils/timeAgo";
import CommentSection from "./CommentSection";
import LikesDialog from "./LikesDialog";
import UserAvatar from "./UserAvatar";

/**
 * Formats the "Liked by ..." summary line from the post's `likes` array.
 */
function formatLikedByText(likes = []) {
  if (!Array.isArray(likes) || likes.length === 0) return "";
  const names = likes.map((like) => like.username).filter(Boolean);
  if (names.length === 0) return `${likes.length} ${likes.length === 1 ? "like" : "likes"}`;
  if (names.length === 1) return `Liked by ${names[0]}`;
  if (names.length === 2) return `Liked by ${names[0]} and ${names[1]}`;
  const remaining = names.length - 2;
  return `Liked by ${names[0]}, ${names[1]} and ${remaining} ${remaining === 1 ? "other" : "others"}`;
}

export default function PostCard({ post, onToggleLike, onAddComment }) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [commentsOpen, setCommentsOpen] = useState(false);
  const [likesOpen, setLikesOpen] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const likes = Array.isArray(post.likes) ? post.likes : [];
  const comments = Array.isArray(post.comments) ? post.comments : [];
  const likesCount = typeof post.likesCount === "number" ? post.likesCount : likes.length;
  const commentsCount =
    typeof post.commentsCount === "number" ? post.commentsCount : comments.length;
  const likedByText = formatLikedByText(likes);

  const handleLikeClick = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    onToggleLike(post._id);
  };

  const handleCommentClick = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    setCommentsOpen((prev) => !prev);
  };

  return (
    <>
      <Card sx={{ overflow: "hidden" }}>
        <Box sx={{ p: 2, pb: 1.5 }}>
          {/* Header: avatar + username + handle + relative time */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <UserAvatar username={post.username} size={42} />
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography
                variant="subtitle1"
                noWrap
                sx={{
                  fontSize: "0.95rem",
                  fontWeight: 700,
                  lineHeight: 1.25,
                  color: "#FFFFFF",
                }}
              >
                {post.username}
              </Typography>
              <Typography
                variant="caption"
                noWrap
                sx={{
                  display: "block",
                  fontSize: "0.78rem",
                  color: "text.secondary",
                  mt: 0.15,
                }}
              >
                @{post.username} · {timeAgo(post.createdAt)}
              </Typography>
            </Box>
          </Box>

          {/* Post text */}
          {post.text && (
            <Typography
              variant="body1"
              sx={{
                mt: 1.5,
                color: "#E8EDF5",
                fontSize: "0.95rem",
                lineHeight: 1.52,
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
              }}
            >
              {post.text}
            </Typography>
          )}

          {/* Post image with reserved height to avoid layout jump during lazy loading */}
          {post.image && !imageError && (
            <Box
              sx={{
                position: "relative",
                mt: 1.5,
                borderRadius: "12px",
                overflow: "hidden",
                bgcolor: "#0D1322",
                border: "1px solid #202A40",
                minHeight: imageLoaded ? "auto" : 220,
              }}
            >
              {!imageLoaded && (
                <Skeleton
                  variant="rectangular"
                  animation="wave"
                  sx={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                  }}
                />
              )}
              <Box
                component="img"
                src={post.image}
                alt={`Post by ${post.username}`}
                loading="lazy"
                decoding="async"
                onLoad={() => setImageLoaded(true)}
                onError={() => setImageError(true)}
                sx={{
                  width: "100%",
                  maxHeight: 520,
                  objectFit: "cover",
                  opacity: imageLoaded ? 1 : 0,
                  transition: "opacity 220ms ease",
                }}
              />
            </Box>
          )}

          {/* Liked-by summary row */}
          {likesCount > 0 && likedByText && (
            <ButtonBase
              onClick={() => setLikesOpen(true)}
              sx={{
                mt: 1.5,
                borderRadius: 1,
                px: 0.25,
                py: 0.2,
                textAlign: "left",
                color: "text.secondary",
                "&:hover": { color: "#E2E8F0" },
              }}
            >
              <Typography variant="caption" sx={{ fontSize: "0.79rem", fontWeight: 500 }}>
                {likedByText}
              </Typography>
            </ButtonBase>
          )}
        </Box>

        <Divider />

        {/* Action row: like & comment */}
        <Box
          sx={{
            px: 1.25,
            py: 0.75,
            display: "flex",
            alignItems: "center",
            gap: 2.5,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.25 }}>
            <IconButton
              aria-label={post.likedByMe ? "Unlike post" : "Like post"}
              aria-pressed={Boolean(post.likedByMe)}
              onClick={handleLikeClick}
              size="small"
              sx={{
                color: post.likedByMe ? "#EF4444" : "#94A3B8",
                transition: "transform 140ms ease, color 140ms ease",
                "&:active": { transform: "scale(0.86)" },
                "&:hover": {
                  color: post.likedByMe ? "#F87171" : "#EF4444",
                  bgcolor: "rgba(239, 68, 68, 0.1)",
                },
              }}
            >
              {post.likedByMe ? (
                <FavoriteRoundedIcon fontSize="small" />
              ) : (
                <FavoriteBorderRoundedIcon fontSize="small" />
              )}
            </IconButton>
            <Typography
              variant="body2"
              sx={{
                fontWeight: 600,
                fontSize: "0.86rem",
                fontVariantNumeric: "tabular-nums",
                color: post.likedByMe ? "#F87171" : "#CBD5E1",
              }}
            >
              {likesCount}
            </Typography>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 0.25 }}>
            <IconButton
              aria-label="Toggle comments"
              aria-expanded={commentsOpen}
              onClick={handleCommentClick}
              size="small"
              sx={{
                color: commentsOpen ? "#168BFF" : "#94A3B8",
                "&:hover": {
                  color: "#168BFF",
                  bgcolor: "rgba(22, 139, 255, 0.1)",
                },
              }}
            >
              {commentsOpen ? (
                <ChatBubbleRoundedIcon fontSize="small" />
              ) : (
                <ChatBubbleOutlineRoundedIcon fontSize="small" />
              )}
            </IconButton>
            <Typography
              variant="body2"
              sx={{
                fontWeight: 600,
                fontSize: "0.86rem",
                fontVariantNumeric: "tabular-nums",
                color: commentsOpen ? "#4DA6FF" : "#CBD5E1",
              }}
            >
              {commentsCount}
            </Typography>
          </Box>
        </Box>

        {/* Expandable comments section */}
        <CommentSection
          open={commentsOpen}
          postId={post._id}
          comments={comments}
          onAddComment={onAddComment}
        />
      </Card>

      <LikesDialog open={likesOpen} onClose={() => setLikesOpen(false)} likes={likes} />
    </>
  );
}

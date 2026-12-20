import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  CircularProgress,
  Collapse,
  Divider,
  IconButton,
  InputBase,
  Typography,
} from "@mui/material";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import { useAuth } from "../context/AuthContext";
import { useSnackbar } from "../context/SnackbarContext";
import { getErrorMessage } from "../utils/getErrorMessage";
import { timeAgo } from "../utils/timeAgo";
import UserAvatar from "./UserAvatar";

const MAX_COMMENT_LENGTH = 500;

export default function CommentSection({ open, postId, comments = [], onAddComment }) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { showError } = useSnackbar();

  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const trimmed = text.trim();
  const canSend = trimmed.length > 0 && trimmed.length <= MAX_COMMENT_LENGTH && !submitting;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    if (!canSend) return;

    setSubmitting(true);
    try {
      await onAddComment(postId, trimmed);
      setText("");
    } catch (err) {
      showError(getErrorMessage(err, "Failed to post comment."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Collapse in={open} timeout="auto" unmountOnExit>
      <Box
        sx={{
          bgcolor: "#0F1626",
          borderTop: "1px solid #1E283D",
          px: 2,
          py: 1.5,
        }}
      >
        <Typography
          variant="subtitle2"
          sx={{
            color: "#E2E8F0",
            fontWeight: 700,
            fontSize: "0.86rem",
            mb: 1.25,
          }}
        >
          Comments ({comments.length})
        </Typography>

        {comments.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5, fontSize: "0.84rem" }}>
            No comments yet. Be the first to share a thought!
          </Typography>
        ) : (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 1.25,
              maxHeight: 280,
              overflowY: "auto",
              pr: 0.5,
              mb: 1.5,
            }}
          >
            {comments.map((comment, index) => (
              <Box
                key={comment._id || `${comment.userId}-${index}`}
                sx={{ display: "flex", gap: 1.25, alignItems: "flex-start" }}
              >
                <UserAvatar username={comment.username} size={30} sx={{ mt: 0.25, flexShrink: 0 }} />
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Box sx={{ display: "flex", alignItems: "baseline", gap: 0.75, flexWrap: "wrap" }}>
                    <Typography
                      variant="subtitle2"
                      sx={{ fontSize: "0.84rem", fontWeight: 700, color: "#F1F5F9" }}
                    >
                      {comment.username}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.74rem" }}>
                      {timeAgo(comment.createdAt)}
                    </Typography>
                  </Box>
                  <Typography
                    variant="body2"
                    sx={{
                      color: "#DCE4F0",
                      fontSize: "0.88rem",
                      whiteSpace: "pre-wrap",
                      wordBreak: "break-word",
                      mt: 0.15,
                    }}
                  >
                    {comment.text}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
        )}

        <Divider sx={{ mb: 1.25 }} />

        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{ display: "flex", alignItems: "center", gap: 1 }}
        >
          <Box
            sx={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              bgcolor: "#1A2338",
              border: "1px solid #2A3652",
              borderRadius: 999,
              px: 1.75,
              py: 0.5,
              "&:focus-within": {
                borderColor: "primary.main",
              },
            }}
          >
            <InputBase
              fullWidth
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder={isAuthenticated ? "Write a comment..." : "Log in to comment..."}
              disabled={submitting}
              onFocus={() => {
                if (!isAuthenticated) navigate("/login");
              }}
              inputProps={{
                maxLength: MAX_COMMENT_LENGTH,
                "aria-label": "Write a comment",
              }}
              sx={{
                fontSize: "0.88rem",
                color: "#F1F5F9",
                "& input::placeholder": {
                  color: "#7E8DA6",
                  opacity: 1,
                },
              }}
            />
            {text.length >= 400 && (
              <Typography
                variant="caption"
                sx={{
                  ml: 1,
                  color: text.length >= 490 ? "warning.main" : "text.disabled",
                  fontVariantNumeric: "tabular-nums",
                  flexShrink: 0,
                }}
              >
                {text.length}/{MAX_COMMENT_LENGTH}
              </Typography>
            )}
          </Box>

          <IconButton
            type="submit"
            aria-label="Send comment"
            disabled={!canSend}
            sx={{
              color: canSend ? "#168BFF" : "#4E5C78",
              bgcolor: canSend ? "rgba(22, 139, 255, 0.14)" : "transparent",
              width: 38,
              height: 38,
              flexShrink: 0,
              "&:hover": {
                bgcolor: "rgba(22, 139, 255, 0.24)",
              },
            }}
          >
            {submitting ? (
              <CircularProgress size={17} color="inherit" />
            ) : (
              <SendRoundedIcon sx={{ fontSize: 19 }} />
            )}
          </IconButton>
        </Box>
      </Box>
    </Collapse>
  );
}

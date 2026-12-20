import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CircularProgress,
  Divider,
  IconButton,
  InputBase,
  Tooltip,
  Typography,
} from "@mui/material";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import PhotoCameraOutlinedIcon from "@mui/icons-material/PhotoCameraOutlined";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import LoginRoundedIcon from "@mui/icons-material/LoginRounded";
import { createPostApi } from "../api/posts";
import { useAuth } from "../context/AuthContext";
import { useSnackbar } from "../context/SnackbarContext";
import { getErrorMessage } from "../utils/getErrorMessage";
import UserAvatar from "./UserAvatar";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const MAX_TEXT_LENGTH = 1000;

export default function CreatePost({ onPostCreated, embedded = false }) {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { showSuccess, showError } = useSnackbar();

  const fileInputRef = useRef(null);
  const [text, setText] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [validationError, setValidationError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Clean up object URLs whenever preview changes or component unmounts.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const clearImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(null);
    setPreviewUrl("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleFileChange = (event) => {
    setValidationError("");
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setValidationError("Please choose a JPEG, PNG, WebP, or GIF image.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setValidationError("Image must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const trimmedText = text.trim();
  const canPost = (trimmedText.length > 0 || Boolean(imageFile)) && !submitting;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canPost) return;

    if (trimmedText.length > MAX_TEXT_LENGTH) {
      setValidationError(`Post text must be at most ${MAX_TEXT_LENGTH} characters.`);
      return;
    }

    setValidationError("");
    setSubmitting(true);

    try {
      const data = await createPostApi({ text: trimmedText, image: imageFile });
      setText("");
      clearImage();
      showSuccess("Post published!");
      if (data?.post && onPostCreated) {
        onPostCreated(data.post);
      }
    } catch (err) {
      const message = getErrorMessage(err, "Failed to publish post.");
      setValidationError(message);
      showError(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <Card
        sx={{
          p: 2.25,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 1.5,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle1" fontWeight={700} color="#FFFFFF">
            Join the conversation
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Log in to share posts, photos, likes, and comments.
          </Typography>
        </Box>
        <Button
          variant="contained"
          size="small"
          startIcon={<LoginRoundedIcon />}
          onClick={() => navigate("/login")}
          sx={{ px: 2.25, py: 0.9, flexShrink: 0 }}
        >
          Login to post
        </Button>
      </Card>
    );
  }

  const content = (
    <Box component="form" onSubmit={handleSubmit} noValidate>
      {!embedded && (
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1.5 }}>
          <Typography variant="h6" sx={{ fontSize: "1.1rem", fontWeight: 700, color: "#FFFFFF" }}>
            Create Post
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <UserAvatar username={user?.username} size={28} />
            <Typography variant="caption" color="text.secondary" fontWeight={600}>
              @{user?.username}
            </Typography>
          </Box>
        </Box>
      )}

      {validationError && (
        <Alert
          severity="error"
          onClose={() => setValidationError("")}
          sx={{ mb: 1.5, py: 0.25 }}
        >
          {validationError}
        </Alert>
      )}

      <InputBase
        fullWidth
        multiline
        minRows={2}
        maxRows={8}
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          if (validationError) setValidationError("");
        }}
        placeholder="What's on your mind?"
        disabled={submitting}
        inputProps={{
          maxLength: MAX_TEXT_LENGTH,
          "aria-label": "Post text",
        }}
        sx={{
          color: "#F1F5F9",
          fontSize: "0.98rem",
          lineHeight: 1.5,
          py: 0.5,
          "& textarea::placeholder": {
            color: "#7E8DA6",
            opacity: 1,
          },
        }}
      />

      {previewUrl && (
        <Box
          sx={{
            position: "relative",
            mt: 1.5,
            borderRadius: "12px",
            overflow: "hidden",
            border: "1px solid #26324B",
            bgcolor: "#0D1322",
          }}
        >
          <Box
            component="img"
            src={previewUrl}
            alt="Selected post preview"
            sx={{
              width: "100%",
              maxHeight: 340,
              objectFit: "cover",
            }}
          />
          <Tooltip title="Remove image">
            <IconButton
              aria-label="Remove image"
              onClick={clearImage}
              disabled={submitting}
              size="small"
              sx={{
                position: "absolute",
                top: 8,
                right: 8,
                bgcolor: "rgba(11, 16, 32, 0.85)",
                color: "#FFFFFF",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                "&:hover": { bgcolor: "rgba(239, 68, 68, 0.9)" },
              }}
            >
              <CloseRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      )}

      <Divider sx={{ mt: 1.5, mb: 1.25 }} />

      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          <input
            ref={fileInputRef}
            type="file"
            accept={ALLOWED_IMAGE_TYPES.join(",")}
            hidden
            onChange={handleFileChange}
          />
          <Tooltip title="Attach image (JPEG, PNG, WebP, GIF · max 5MB)">
            <span>
              <IconButton
                aria-label="Attach image"
                onClick={() => fileInputRef.current?.click()}
                disabled={submitting}
                size="small"
                sx={{
                  color: "#168BFF",
                  bgcolor: "rgba(22, 139, 255, 0.1)",
                  border: "1px solid rgba(22, 139, 255, 0.25)",
                  width: 38,
                  height: 38,
                  "&:hover": { bgcolor: "rgba(22, 139, 255, 0.2)" },
                }}
              >
                <PhotoCameraOutlinedIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>

          {text.length > 0 && (
            <Typography
              variant="caption"
              sx={{
                ml: 1,
                color: text.length >= 950 ? "warning.main" : "text.disabled",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {text.length}/{MAX_TEXT_LENGTH}
            </Typography>
          )}
        </Box>

        <Button
          type="submit"
          variant="outlined"
          disabled={!canPost}
          startIcon={
            submitting ? (
              <CircularProgress size={16} color="inherit" />
            ) : (
              <SendRoundedIcon sx={{ fontSize: 17 }} />
            )
          }
          sx={{
            px: 2.5,
            py: 0.75,
            color: canPost ? "#FFFFFF" : "text.disabled",
            borderColor: canPost ? "#E2E8F0" : "#28334D",
            bgcolor: canPost ? "rgba(255, 255, 255, 0.04)" : "transparent",
            "&:hover": {
              borderColor: "#168BFF",
              bgcolor: "rgba(22, 139, 255, 0.18)",
            },
            "&.Mui-disabled": {
              color: "#52607A",
              borderColor: "#232E45",
            },
          }}
        >
          {submitting ? "Posting..." : "Post"}
        </Button>
      </Box>
    </Box>
  );

  if (embedded) return content;

  return <Card sx={{ p: 2 }}>{content}</Card>;
}

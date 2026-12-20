import { Dialog, DialogContent, DialogTitle, IconButton, Typography } from "@mui/material";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import CreatePost from "./CreatePost";

export default function CreatePostDialog({ open, onClose, onPostCreated }) {
  const handleCreated = (post) => {
    if (onPostCreated) onPostCreated(post);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          py: 1.5,
          px: 2.25,
          borderBottom: "1px solid #1F2940",
        }}
      >
        <Typography variant="subtitle1" fontWeight={700} color="#FFFFFF">
          Create Post
        </Typography>
        <IconButton
          aria-label="Close create post dialog"
          onClick={onClose}
          size="small"
          sx={{ color: "text.secondary" }}
        >
          <CloseRoundedIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 2.25 }}>
        <CreatePost embedded onPostCreated={handleCreated} />
      </DialogContent>
    </Dialog>
  );
}

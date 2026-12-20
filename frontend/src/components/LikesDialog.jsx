import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Typography,
} from "@mui/material";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import FavoriteRoundedIcon from "@mui/icons-material/FavoriteRounded";
import UserAvatar from "./UserAvatar";

export default function LikesDialog({ open, onClose, likes = [] }) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          py: 1.75,
          px: 2.25,
          borderBottom: "1px solid #1F2940",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <FavoriteRoundedIcon sx={{ color: "error.main", fontSize: 20 }} />
          <Typography variant="subtitle1" fontWeight={700}>
            Liked by ({likes.length})
          </Typography>
        </Box>
        <IconButton aria-label="Close likes dialog" onClick={onClose} size="small" sx={{ color: "text.secondary" }}>
          <CloseRoundedIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 0, maxHeight: 380 }}>
        {likes.length === 0 ? (
          <Box sx={{ py: 4, px: 3, textAlign: "center" }}>
            <Typography variant="body2" color="text.secondary">
              No likes yet.
            </Typography>
          </Box>
        ) : (
          <List disablePadding sx={{ py: 0.75 }}>
            {likes.map((like, idx) => (
              <ListItem
                key={like.userId || `${like.username}-${idx}`}
                sx={{ px: 2.25, py: 1 }}
              >
                <ListItemAvatar sx={{ minWidth: 48 }}>
                  <UserAvatar username={like.username} size={36} />
                </ListItemAvatar>
                <ListItemText
                  primary={like.username}
                  secondary={`@${like.username}`}
                  slotProps={{
                    primary: { fontWeight: 600, fontSize: "0.92rem" },
                    secondary: { fontSize: "0.78rem", color: "text.secondary" },
                  }}
                />
              </ListItem>
            ))}
          </List>
        )}
      </DialogContent>
    </Dialog>
  );
}

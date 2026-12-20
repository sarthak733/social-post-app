import { Avatar, Box } from "@mui/material";
import { getAvatarGradient, getInitial } from "../utils/avatarColor";

/**
 * Circular initial-letter avatar. Set `ring` for the colorful gradient border
 * seen on the profile avatar in the reference header.
 */
export default function UserAvatar({ username = "", size = 40, ring = false, sx = {} }) {
  const avatar = (
    <Avatar
      sx={{
        width: size,
        height: size,
        fontSize: Math.max(12, Math.round(size * 0.42)),
        fontWeight: 700,
        color: "#FFFFFF",
        background: getAvatarGradient(username),
        userSelect: "none",
        ...(!ring ? sx : {}),
      }}
    >
      {getInitial(username)}
    </Avatar>
  );

  if (!ring) return avatar;

  return (
    <Box
      sx={{
        display: "inline-flex",
        p: "2px",
        borderRadius: "50%",
        background: "conic-gradient(from 180deg, #168BFF, #8B5CF6, #F59E0B, #EC4899, #168BFF)",
        flexShrink: 0,
        ...sx,
      }}
    >
      <Box
        sx={{
          p: "1.5px",
          borderRadius: "50%",
          bgcolor: "#0B1020",
          display: "flex",
        }}
      >
        {avatar}
      </Box>
    </Box>
  );
}

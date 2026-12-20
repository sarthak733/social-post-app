import { useNavigate } from "react-router-dom";
import {
  AppBar,
  Box,
  Button,
  CircularProgress,
  IconButton,
  Toolbar,
  Tooltip,
  Typography,
} from "@mui/material";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import { useAuth } from "../context/AuthContext";
import UserAvatar from "./UserAvatar";

export default function AppHeader({
  title = "Social",
  showBack = false,
  onRefresh,
  refreshing = false,
}) {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: "rgba(11, 16, 32, 0.92)",
        backdropFilter: "blur(12px)",
        borderBottom: "1px solid #1E283D",
        zIndex: (theme) => theme.zIndex.appBar,
      }}
    >
      <Toolbar
        sx={{
          width: "100%",
          maxWidth: 600,
          mx: "auto",
          px: { xs: 2, sm: 2.5 },
          minHeight: { xs: 58, sm: 62 },
          justifyContent: "space-between",
          gap: 1,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}>
          {showBack && (
            <IconButton
              aria-label="Go back"
              onClick={() => navigate(-1)}
              size="small"
              sx={{ color: "text.primary", ml: -0.75 }}
            >
              <ArrowBackRoundedIcon />
            </IconButton>
          )}
          <Typography
            variant="h5"
            component="h1"
            noWrap
            sx={{
              fontSize: { xs: "1.35rem", sm: "1.45rem" },
              fontWeight: 800,
              letterSpacing: "-0.025em",
              color: "#FFFFFF",
            }}
          >
            {title}
          </Typography>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          {onRefresh && (
            <Tooltip title="Refresh feed">
              <span>
                <IconButton
                  aria-label="Refresh feed"
                  onClick={onRefresh}
                  disabled={refreshing}
                  size="small"
                  sx={{
                    color: "#CBD5E1",
                    bgcolor: "#141D31",
                    border: "1px solid #24304A",
                    width: 36,
                    height: 36,
                    "&:hover": { bgcolor: "#1B2640" },
                  }}
                >
                  {refreshing ? (
                    <CircularProgress size={16} color="primary" />
                  ) : (
                    <RefreshRoundedIcon fontSize="small" />
                  )}
                </IconButton>
              </span>
            </Tooltip>
          )}

          {isAuthenticated && user ? (
            <Tooltip title={`@${user.username}`}>
              <IconButton
                aria-label="Open profile"
                onClick={() => navigate("/profile")}
                sx={{ p: 0 }}
              >
                <UserAvatar username={user.username} size={34} ring />
              </IconButton>
            </Tooltip>
          ) : (
            <Button
              variant="outlined"
              size="small"
              onClick={() => navigate("/login")}
              sx={{
                color: "#FFFFFF",
                borderColor: "#2C3B59",
                bgcolor: "#141D31",
                px: 1.75,
                py: 0.5,
                fontSize: "0.82rem",
                "&:hover": {
                  borderColor: "primary.main",
                  bgcolor: "rgba(22, 139, 255, 0.12)",
                },
              }}
            >
              Log in
            </Button>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
}

import { useNavigate } from "react-router-dom";
import { Box, Button, Card, Divider, Skeleton, Typography } from "@mui/material";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import LoginRoundedIcon from "@mui/icons-material/LoginRounded";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import AlternateEmailRoundedIcon from "@mui/icons-material/AlternateEmailRounded";
import AppLayout from "../components/AppLayout";
import UserAvatar from "../components/UserAvatar";
import { useAuth } from "../context/AuthContext";
import { useSnackbar } from "../context/SnackbarContext";

export default function Profile() {
  const navigate = useNavigate();
  const { user, isAuthenticated, loading, logout } = useAuth();
  const { showInfo } = useSnackbar();

  const handleLogout = () => {
    logout();
    showInfo("You have been logged out.");
    navigate("/", { replace: true });
  };

  return (
    <AppLayout title="Profile" showBack>
      {loading ? (
        <Card sx={{ p: 3, textAlign: "center" }}>
          <Skeleton variant="circular" width={84} height={84} sx={{ mx: "auto", mb: 2 }} />
          <Skeleton variant="text" width="45%" height={28} sx={{ mx: "auto" }} />
          <Skeleton variant="text" width="60%" height={20} sx={{ mx: "auto" }} />
        </Card>
      ) : !isAuthenticated || !user ? (
        <Card sx={{ p: 3.5, textAlign: "center" }}>
          <Typography variant="h6" color="#FFFFFF" gutterBottom>
            You&apos;re browsing as a guest
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Log in or create an account to manage your profile and publish posts.
          </Typography>
          <Box sx={{ display: "flex", justifyContent: "center", gap: 1.5, flexWrap: "wrap" }}>
            <Button
              variant="contained"
              startIcon={<LoginRoundedIcon />}
              onClick={() => navigate("/login")}
            >
              Log in
            </Button>
            <Button
              variant="outlined"
              onClick={() => navigate("/signup")}
              sx={{ borderColor: "#2E3C5A", color: "#FFFFFF" }}
            >
              Sign up
            </Button>
          </Box>
        </Card>
      ) : (
        <Card sx={{ overflow: "hidden" }}>
          <Box
            sx={{
              p: 3,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              background:
                "linear-gradient(180deg, rgba(22, 139, 255, 0.14) 0%, rgba(19, 26, 43, 0) 100%)",
            }}
          >
            <UserAvatar username={user.username} size={84} ring />
            <Typography variant="h5" color="#FFFFFF" sx={{ mt: 2 }}>
              {user.username}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              @{user.username}
            </Typography>
          </Box>

          <Divider />

          <Box sx={{ p: 2.5, display: "flex", flexDirection: "column", gap: 1.75 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <AlternateEmailRoundedIcon sx={{ color: "primary.main", fontSize: 20 }} />
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="caption" color="text.secondary" display="block">
                  Username
                </Typography>
                <Typography variant="body1" fontWeight={600} noWrap>
                  {user.username}
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <EmailOutlinedIcon sx={{ color: "primary.main", fontSize: 20 }} />
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="caption" color="text.secondary" display="block">
                  Email
                </Typography>
                <Typography variant="body1" fontWeight={600} noWrap>
                  {user.email}
                </Typography>
              </Box>
            </Box>
          </Box>

          <Divider />

          <Box sx={{ p: 2.5 }}>
            <Button
              variant="outlined"
              color="error"
              fullWidth
              startIcon={<LogoutRoundedIcon />}
              onClick={handleLogout}
              sx={{
                py: 1.1,
                borderColor: "rgba(239, 68, 68, 0.45)",
                "&:hover": {
                  borderColor: "error.main",
                  bgcolor: "rgba(239, 68, 68, 0.12)",
                },
              }}
            >
              Logout
            </Button>
          </Box>
        </Card>
      )}
    </AppLayout>
  );
}

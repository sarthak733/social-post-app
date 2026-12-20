import { useLocation, useNavigate } from "react-router-dom";
import { BottomNavigation, BottomNavigationAction, Box, Paper } from "@mui/material";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import AddCircleOutlineRoundedIcon from "@mui/icons-material/AddCircleOutlineRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";
import { useAuth } from "../context/AuthContext";

/**
 * Fixed dark bottom navigation bar matching the reference app shell.
 * Full-width dark bar with centered 600px action rail on desktop.
 */
export default function BottomNav({ onCreateClick }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const currentTab = location.pathname.startsWith("/profile")
    ? "profile"
    : location.pathname === "/"
    ? "home"
    : false;

  const handleChange = (_, newValue) => {
    if (newValue === "home") {
      navigate("/");
    } else if (newValue === "create") {
      if (!isAuthenticated) {
        navigate("/login");
        return;
      }
      if (onCreateClick) {
        onCreateClick();
      } else {
        navigate("/?compose=1");
      }
    } else if (newValue === "profile") {
      navigate(isAuthenticated ? "/profile" : "/login");
    }
  };

  return (
    <Paper
      component="nav"
      aria-label="Primary navigation"
      elevation={0}
      sx={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        bgcolor: "rgba(15, 22, 39, 0.96)",
        backdropFilter: "blur(14px)",
        border: "none",
        borderTop: "1px solid #1F2A40",
        borderRadius: 0,
        pb: "env(safe-area-inset-bottom)",
        zIndex: (theme) => theme.zIndex.appBar,
      }}
    >
      <Box sx={{ maxWidth: 600, mx: "auto" }}>
        <BottomNavigation
          value={currentTab}
          onChange={handleChange}
          showLabels
          sx={{
            bgcolor: "transparent",
            height: 64,
            "& .MuiBottomNavigationAction-root": {
              color: "#7E8DA6",
              minWidth: 64,
              py: 1,
              gap: 0.25,
              transition: "color 150ms ease",
              "&.Mui-selected": {
                color: "#168BFF",
              },
            },
            "& .MuiBottomNavigationAction-label": {
              fontSize: "0.72rem",
              fontWeight: 500,
              "&.Mui-selected": {
                fontSize: "0.74rem",
                fontWeight: 700,
              },
            },
          }}
        >
          <BottomNavigationAction
            value="home"
            label="Home"
            icon={currentTab === "home" ? <HomeRoundedIcon /> : <HomeOutlinedIcon />}
          />
          <BottomNavigationAction
            value="create"
            label="Create"
            icon={<AddCircleOutlineRoundedIcon />}
          />
          <BottomNavigationAction
            value="profile"
            label={isAuthenticated ? "Profile" : "Account"}
            icon={currentTab === "profile" ? <PersonRoundedIcon /> : <PersonOutlineRoundedIcon />}
          />
        </BottomNavigation>
      </Box>
    </Paper>
  );
}

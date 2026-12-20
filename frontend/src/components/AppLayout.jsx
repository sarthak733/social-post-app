import { Box } from "@mui/material";
import AppHeader from "./AppHeader";
import BottomNav from "./BottomNav";

/**
 * Mobile-first page shell with sticky top bar, centered 600px column,
 * and fixed bottom navigation with safe padding.
 */
export default function AppLayout({
  title,
  showBack = false,
  onRefresh,
  refreshing = false,
  onCreateClick,
  showBottomNav = true,
  children,
}) {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "background.default",
        display: "flex",
        flexDirection: "column",
        overflowX: "hidden",
      }}
    >
      <AppHeader
        title={title}
        showBack={showBack}
        onRefresh={onRefresh}
        refreshing={refreshing}
      />

      <Box
        component="main"
        sx={{
          flex: 1,
          width: "100%",
          maxWidth: 600,
          mx: "auto",
          px: { xs: 1.5, sm: 2 },
          pt: 2,
          pb: showBottomNav ? "96px" : 4,
        }}
      >
        {children}
      </Box>

      {showBottomNav && <BottomNav onCreateClick={onCreateClick} />}
    </Box>
  );
}

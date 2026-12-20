import { createTheme } from "@mui/material/styles";

/**
 * Dark navy / slate theme derived from the reference Social UI screenshots:
 * deep navy canvas, elevated bordered cards, crisp blue primary accent,
 * red active like state, and pill-shaped interactive controls.
 */
const theme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: "#168BFF",
      light: "#4DA6FF",
      dark: "#0B6AD1",
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: "#8B5CF6",
      light: "#A78BFA",
      dark: "#6D28D9",
      contrastText: "#FFFFFF",
    },
    error: {
      main: "#EF4444",
      light: "#F87171",
      dark: "#DC2626",
    },
    success: {
      main: "#22C55E",
      light: "#4ADE80",
      dark: "#16A34A",
    },
    warning: {
      main: "#F59E0B",
    },
    background: {
      default: "#0B1020",
      paper: "#131A2B",
    },
    divider: "#222C42",
    text: {
      primary: "#F1F5F9",
      secondary: "#8B98B1",
      disabled: "#5A6780",
    },
  },
  shape: {
    borderRadius: 16,
  },
  typography: {
    fontFamily: '"Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    h5: {
      fontWeight: 700,
      letterSpacing: "-0.02em",
    },
    h6: {
      fontWeight: 700,
      letterSpacing: "-0.015em",
    },
    subtitle1: {
      fontWeight: 600,
    },
    body1: {
      fontSize: "0.95rem",
      lineHeight: 1.5,
    },
    body2: {
      fontSize: "0.85rem",
      lineHeight: 1.45,
    },
    button: {
      textTransform: "none",
      fontWeight: 600,
      letterSpacing: "0.01em",
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: "#0B1020",
          color: "#F1F5F9",
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
          backgroundColor: "#131A2B",
          border: "1px solid #222C42",
        },
      },
    },
    MuiCard: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundImage: "none",
          backgroundColor: "#131A2B",
          border: "1px solid #222C42",
          borderRadius: 16,
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 999,
          paddingInline: 18,
        },
        containedPrimary: {
          backgroundColor: "#168BFF",
          "&:hover": {
            backgroundColor: "#339AFF",
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: "#0F1627",
          borderRadius: 12,
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "#26324B",
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "#3B4C70",
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: "#168BFF",
            borderWidth: 1.5,
          },
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundColor: "#131A2B",
          border: "1px solid #25314A",
          borderRadius: 20,
          backgroundImage: "none",
        },
      },
    },
    MuiSkeleton: {
      styleOverrides: {
        root: {
          backgroundColor: "rgba(148, 163, 184, 0.12)",
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: {
          borderColor: "#1F2940",
        },
      },
    },
  },
});

export default theme;

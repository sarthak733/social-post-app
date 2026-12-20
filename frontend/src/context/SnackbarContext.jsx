import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { Alert, Snackbar } from "@mui/material";

const SnackbarContext = createContext(null);

export function SnackbarProvider({ children }) {
  const [state, setState] = useState({
    open: false,
    message: "",
    severity: "info",
  });

  const showSnackbar = useCallback((message, severity = "info") => {
    setState({ open: true, message, severity });
  }, []);

  const showSuccess = useCallback((message) => showSnackbar(message, "success"), [showSnackbar]);
  const showError = useCallback((message) => showSnackbar(message, "error"), [showSnackbar]);
  const showInfo = useCallback((message) => showSnackbar(message, "info"), [showSnackbar]);

  const handleClose = useCallback((_, reason) => {
    if (reason === "clickaway") return;
    setState((prev) => ({ ...prev, open: false }));
  }, []);

  const value = useMemo(
    () => ({ showSnackbar, showSuccess, showError, showInfo }),
    [showSnackbar, showSuccess, showError, showInfo]
  );

  return (
    <SnackbarContext.Provider value={value}>
      {children}
      <Snackbar
        open={state.open}
        autoHideDuration={3500}
        onClose={handleClose}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        sx={{ mt: { xs: 7, sm: 2 } }}
      >
        <Alert
          onClose={handleClose}
          severity={state.severity}
          variant="filled"
          sx={{
            width: "100%",
            maxWidth: 420,
            borderRadius: 999,
            fontWeight: 500,
            boxShadow: "0 10px 28px rgba(0, 0, 0, 0.45)",
          }}
        >
          {state.message}
        </Alert>
      </Snackbar>
    </SnackbarContext.Provider>
  );
}

export function useSnackbar() {
  const ctx = useContext(SnackbarContext);
  if (!ctx) {
    throw new Error("useSnackbar must be used within SnackbarProvider");
  }
  return ctx;
}

/**
 * Extracts a human-readable error message from an Axios error.
 * Prefers the first backend field validation message when available.
 */
export function getErrorMessage(error, fallback = "Something went wrong. Please try again.") {
  if (!error) return fallback;

  const data = error.response?.data;
  if (data) {
    if (Array.isArray(data.errors) && data.errors.length > 0 && data.errors[0]?.message) {
      return data.errors[0].message;
    }
    if (typeof data.message === "string" && data.message.trim()) {
      return data.message;
    }
  }

  if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
    return "Cannot reach the server. Please check your connection and try again.";
  }

  if (typeof error.message === "string" && error.message.trim()) {
    return error.message;
  }

  return fallback;
}

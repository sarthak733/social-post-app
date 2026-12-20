import axios from "axios";

export const TOKEN_STORAGE_KEY = "pulsefeed_token";
export const USER_STORAGE_KEY = "pulsefeed_user";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

// Registered by AuthContext so a 401 response can immediately clear auth state.
let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

// Attach Bearer token to every request when present in localStorage.
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Automatically log out if an authenticated request returns 401 Unauthorized.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || "";
    const isAuthCredentialRoute =
      url.includes("/auth/login") || url.includes("/auth/signup");

    if (status === 401 && !isAuthCredentialRoute && localStorage.getItem(TOKEN_STORAGE_KEY)) {
      if (typeof unauthorizedHandler === "function") {
        unauthorizedHandler();
      } else {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        localStorage.removeItem(USER_STORAGE_KEY);
      }
    }

    return Promise.reject(error);
  }
);

export default api;

import axios from "axios";

/**
 * Shared axios instance. Base URL is relative so it targets the app's own
 * Route Handlers on the server and the browser alike. Swap baseURL for an
 * env-driven value when pointing at a real backend.
 */
export const apiClient = axios.create({
  baseURL: "/api",
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

// Centralised error normalisation — components get clean Error messages.
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.message ??
      error?.message ??
      "Something went wrong. Please try again.";
    return Promise.reject(new Error(message));
  },
);

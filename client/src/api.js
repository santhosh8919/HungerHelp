import { getAuthToken } from "./auth";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:5000" : "")
).replace(/\/+$/, "");

export const API_URL = API_BASE_URL ? `${API_BASE_URL}/api` : "";

export const apiRequest = async (path, options = {}) => {
  if (!API_BASE_URL) {
    throw new Error("The API URL is not configured. Set VITE_API_URL in the deployment environment.");
  }

  const headers = new Headers(options.headers || {});
  const token = options.token || getAuthToken();

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || "The request could not be completed.");
    error.status = response.status;
    throw error;
  }
  return data;
};

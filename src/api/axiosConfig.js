import axios from "axios";
import { getStoredUser, clearStoredUser } from "../utils/auth";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
    "ngrok-skip-browser-warning": "true"
  },
});

console.log("Base URL is", BASE_URL);

// ✅ Request interceptor (Auth)
api.interceptors.request.use((config) => {
  const user = getStoredUser();
  if (user?.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});
api.interceptors.response.use(
  console.log("calling axios config"),
  (response) => response,
  (error) => {
    const status = error.response?.status;

    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      "Something went wrong";

    if (status === 401) {
      clearStoredUser();
      window.location.reload();
    }

    // ✅ Normalize error
    error.message = message;

    return Promise.reject(error);
  }
);

export default api;
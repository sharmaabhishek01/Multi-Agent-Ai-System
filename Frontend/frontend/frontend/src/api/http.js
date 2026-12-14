import axios from "axios";

// Override with VITE_API_URL in frontend/.env if the backend runs elsewhere.
export const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export const http = axios.create({
  baseURL: API_URL,
  timeout: 180_000, // LLM + search agents can take a while
  headers: { "Content-Type": "application/json" },
});

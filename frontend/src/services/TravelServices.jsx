
import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000",
  timeout: 120000,
  headers: {
    "Content-Type": "application/json",
  },
});

export const planTravel = async (query, threadId) => {
  try {
    const response = await API.post("/plan-travel", {
      user_query: query,
      thread_id: threadId,
    });

    if (!response.data.success) {
      throw new Error("Travel planning was unsuccessful.");
    }

    return response.data.data;

  } catch (error) {
    console.error("Travel API Error:", error);

    throw new Error(
      error.response?.data?.detail ||
      error.message ||
      "Unable to connect to TravelAI server."
    );
  }
};

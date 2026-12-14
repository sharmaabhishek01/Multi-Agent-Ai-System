import axios from "axios";
import { http, API_URL } from "./http";

/** FastAPI sends `detail` as a string, or a list of objects for validation errors. */
function readDetail(detail) {
  if (!detail) return null;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) return detail.map((d) => d?.msg || JSON.stringify(d)).join("; ");
  return JSON.stringify(detail);
}

/** Thrown when the user cancels; callers treat it as "not an error". */
export class RequestCancelled extends Error {
  constructor() {
    super("Request cancelled");
    this.name = "RequestCancelled";
  }
}

/**
 * POST /plan-travel
 * Resolves with `{ answer, flight_result, hotel_result, itinerary, llm_calls }`.
 */
export async function planTravel(query, threadId, signal) {
  try {
    const { data } = await http.post(
      "/plan-travel",
      { user_query: query, thread_id: threadId },
      { signal }
    );

    if (!data?.success || !data.data) {
      throw new Error("The planner finished without returning a plan.");
    }
    return data.data;
  } catch (error) {
    if (axios.isCancel(error)) throw new RequestCancelled();

    if (error.response) {
      throw new Error(
        readDetail(error.response.data?.detail) ||
          `The server returned an error (${error.response.status}).`
      );
    }
    if (error.code === "ECONNABORTED") {
      throw new Error(
        "The request timed out. The agents took longer than three minutes. Try a shorter or simpler request."
      );
    }
    if (error.request) {
      throw new Error(
        `Can't reach the planner at ${API_URL}. Start the backend with "uvicorn api:app --reload --port 8000" and try again.`
      );
    }
    throw error;
  }
}

/** GET / — used for the connection indicator in the navbar. */
export async function checkApi(signal) {
  try {
    await http.get("/", { signal, timeout: 4000 });
    return true;
  } catch {
    return false;
  }
}

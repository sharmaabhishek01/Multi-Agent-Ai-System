
import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Get or create a persistent client ID.
const getClientId = () => {
  let clientId = localStorage.getItem("travel_client_id");

  if (!clientId) {
    clientId = crypto.randomUUID();
    localStorage.setItem("travel_client_id", clientId);
  }

  return clientId;
};

// Generate a travel plan.
export const planTravel = async (userQuery, threadId) => {
  const response = await API.post(
    "/plan-travel",
    {
      user_query: userQuery,
      thread_id: threadId,
    },
    {
      headers: {
        "X-Client-Id": getClientId(),
      },
    }
  );

  return response.data;
};

// Fetch previously generated trips.
export const getTrips = async () => {
  const response = await API.get("/trips", {
    headers: {
      "X-Client-Id": getClientId(),
    },
  });

  return response.data;
};

// Fetch one complete saved travel plan.
export const getTrip = async (tripId) => {
  const response = await API.get(`/trips/${tripId}`, {
    headers: {
      "X-Client-Id": getClientId(),
    },
  });

  return response.data;
};



// Delete one specific trip.
export const deleteTrip = async (tripId) => {
  const response = await API.delete(`/trips/${tripId}`, {
    headers: {
      "X-Client-Id": getClientId(),
    },
  });

  return response.data;
};

// Delete all trips belonging to this client.
export const deleteAllTrips = async () => {
  const response = await API.delete("/trips", {
    headers: {
      "X-Client-Id": getClientId(),
    },
  });

  return response.data;
};

export default API;

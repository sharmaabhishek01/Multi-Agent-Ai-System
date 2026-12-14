import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { readJSON, writeJSON } from "@/lib/storage";
import { newId } from "@/lib/id";

const KEY = "travelai.trips.v1";
const MAX_TRIPS = 25;

const TripsContext = createContext(null);

/**
 * Saved plans live in the browser (localStorage) so results survive a refresh
 * and users can reopen earlier trips. The backend has no "list trips" endpoint.
 */
export function TripsProvider({ children }) {
  const [trips, setTrips] = useState(() => {
    const saved = readJSON(KEY, []);
    return Array.isArray(saved) ? saved : [];
  });

  const commit = useCallback((next) => {
    setTrips(next);
    writeJSON(KEY, next);
  }, []);

  const addTrip = useCallback(
    ({ query, threadId, result }) => {
      const trip = {
        id: newId(),
        threadId,
        query,
        result,
        createdAt: new Date().toISOString(),
      };
      // Newest first. If storage is full, writeJSON fails quietly and the trip
      // still shows for this session.
      commit([trip, ...trips].slice(0, MAX_TRIPS));
      return trip;
    },
    [trips, commit]
  );

  const removeTrip = useCallback(
    (id) => commit(trips.filter((t) => t.id !== id)),
    [trips, commit]
  );

  const clearTrips = useCallback(() => commit([]), [commit]);

  const value = useMemo(
    () => ({ trips, addTrip, removeTrip, clearTrips }),
    [trips, addTrip, removeTrip, clearTrips]
  );

  return <TripsContext.Provider value={value}>{children}</TripsContext.Provider>;
}

export function useTrips() {
  const ctx = useContext(TripsContext);
  if (!ctx) throw new Error("useTrips must be used inside <TripsProvider>");
  return ctx;
}

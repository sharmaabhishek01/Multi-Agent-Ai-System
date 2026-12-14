import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { planTravel, RequestCancelled } from "@/api/travel";
import { useTrips } from "@/context/TripsContext";
import { newId } from "@/lib/id";

/**
 * Runs one planning request.
 *   status: "idle" | "running" | "error"
 * On success the trip is saved and the user lands on /trip/:id.
 * Every request gets a fresh LangGraph thread_id, so trips never bleed together.
 */
export function usePlanner() {
  const navigate = useNavigate();
  const { addTrip } = useTrips();

  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const controllerRef = useRef(null);

  // Abort an in-flight request if the user leaves the page.
  useEffect(() => () => controllerRef.current?.abort(), []);

  const run = useCallback(
    async (query) => {
      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;

      const threadId = newId();
      setStatus("running");
      setError("");
      setActiveQuery(query);

      try {
        const result = await planTravel(query, threadId, controller.signal);
        const trip = addTrip({ query, threadId, result });
        navigate(`/trip/${trip.id}`);
      } catch (err) {
        if (err instanceof RequestCancelled) {
          setStatus("idle");
          return;
        }
        setError(err.message || "Something went wrong while planning your trip.");
        setStatus("error");
      }
    },
    [addTrip, navigate]
  );

  const cancel = useCallback(() => controllerRef.current?.abort(), []);

  return { status, error, activeQuery, run, cancel };
}

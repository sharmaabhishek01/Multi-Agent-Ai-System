
import { useEffect, useState } from "react";
import {
  Clock,
  MapPin,
  CalendarDays,
  RefreshCw,
  ArrowLeft,
  Sparkles,
} from "lucide-react";

import { getTrips } from "../services/api";

function TripHistory({ onBack }) {
  const [trips, setTrips] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTrips = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getTrips();

      // Support either { trips: [...] } or { data: [...] }.
      const tripList = Array.isArray(response)
        ? response
        : response.trips || response.data || [];

      setTrips(tripList);
    } catch (err) {
      console.error("Trip history error:", err);
      setError(
        err.response?.data?.detail ||
        "Unable to load your trip history."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrips();
  }, []);

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString();
  };

  if (selectedTrip) {
    const result = selectedTrip.result || {};

    return (
      <section className="mx-auto max-w-5xl px-5 py-10 md:px-8">
        <button
          onClick={() => setSelectedTrip(null)}
          className="mb-6 flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300"
        >
          <ArrowLeft size={18} />
          Back to Trip History
        </button>

        <div className="rounded-2xl border border-white/10 bg-slate-900 p-6">
          <h2 className="mb-2 text-2xl font-bold text-white">
            Saved Travel Plan
          </h2>

          <p className="mb-6 text-sm text-slate-400">
            {selectedTrip.query}
          </p>

          <div className="whitespace-pre-wrap break-words leading-7 text-slate-300">
            {result.answer || "No saved answer available."}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-5xl px-5 py-10 md:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <Clock className="text-blue-400" size={22} />
            <h2 className="text-2xl font-bold text-white">
              Trip History
            </h2>
          </div>

          <p className="text-sm text-slate-400">
            View your previously generated travel plans.
          </p>
        </div>

        <button
          onClick={fetchTrips}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-300 transition hover:bg-white/10 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {loading && (
        <div className="py-16 text-center text-slate-400">
          Loading your trips...
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-400">
          {error}
        </div>
      )}

      {!loading && !error && trips.length === 0 && (
        <div className="rounded-2xl border border-white/10 bg-slate-900 p-10 text-center">
          <MapPin className="mx-auto mb-4 text-slate-500" size={35} />

          <h3 className="text-lg font-semibold text-white">
            No trips found
          </h3>

          <p className="mt-2 text-sm text-slate-400">
            Generate your first travel plan to see it here.
          </p>

          <button
            onClick={onBack}
            className="mt-5 rounded-xl bg-blue-600 px-5 py-2 text-sm font-medium hover:bg-blue-500"
          >
            Plan a Trip
          </button>
        </div>
      )}

      {!loading && !error && trips.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {trips.map((trip) => (
            <button
              key={trip.id}
              onClick={() => setSelectedTrip(trip)}
              className="rounded-2xl border border-white/10 bg-slate-900 p-5 text-left transition hover:border-blue-500/40 hover:bg-slate-800"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="rounded-lg bg-blue-500/10 p-2 text-blue-400">
                  <MapPin size={20} />
                </span>

                <Sparkles size={18} className="text-blue-400" />
              </div>

              <h3 className="mb-3 line-clamp-2 font-semibold text-white">
                {trip.query || "Travel Plan"}
              </h3>

              <div className="flex items-center gap-2 text-xs text-slate-400">
                <CalendarDays size={14} />
                {formatDate(trip.created_at)}
              </div>

              <p className="mt-4 text-sm font-medium text-blue-400">
                View Travel Plan →
              </p>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

export default TripHistory;

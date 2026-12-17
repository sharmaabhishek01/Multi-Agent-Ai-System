
import { useEffect, useMemo, useState } from "react";

import {
  Clock,
  MapPin,
  CalendarDays,
  RefreshCw,
  ArrowLeft,
  Sparkles,
  Trash2,
  AlertTriangle,
  Search,
  Plane,
} from "lucide-react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  getTrips,
  deleteTrip,
  deleteAllTrips,
} from "../services/api";

function TripHistory({ onBack }) {
  const [trips, setTrips] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const [deletingId, setDeletingId] = useState(null);
  const [deletingAll, setDeletingAll] = useState(false);

  // Fetch Trip History
  const fetchTrips = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await getTrips();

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
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTrips();
  }, []);

  // Search Trips
  const filteredTrips = useMemo(() => {
    const search = searchQuery.trim().toLowerCase();

    if (!search) return trips;

    return trips.filter((trip) =>
      (trip.query || "").toLowerCase().includes(search)
    );
  }, [trips, searchQuery]);

  // Delete Individual Trip
  const handleDeleteTrip = async (tripId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this travel plan?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(tripId);
      setError("");

      await deleteTrip(tripId);

      setTrips((previousTrips) =>
        previousTrips.filter((trip) => trip.id !== tripId)
      );

      if (selectedTrip?.id === tripId) {
        setSelectedTrip(null);
      }
    } catch (err) {
      console.error("Delete trip error:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to delete this trip."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Delete All Trips
  const handleDeleteAll = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete ALL your travel history? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setDeletingAll(true);
      setError("");

      await deleteAllTrips();

      setTrips([]);
      setSelectedTrip(null);
    } catch (err) {
      console.error("Delete all trips error:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to clear your trip history."
      );
    } finally {
      setDeletingAll(false);
    }
  };

  // Format Date
  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleString();
  };

  // Selected Trip Details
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

        <div className="mb-5 flex justify-end">

          <button
            onClick={() => handleDeleteTrip(selectedTrip.id)}
            disabled={deletingId === selectedTrip.id}
            className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-400 hover:bg-red-500/20 disabled:opacity-50"
          >
            <Trash2 size={16} />

            {deletingId === selectedTrip.id
              ? "Deleting..."
              : "Delete Trip"}
          </button>

        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-900 p-6">

          <div className="mb-5 flex items-center gap-3">

            <div className="rounded-xl bg-blue-500/10 p-3">
              <Plane className="text-blue-400" size={24} />
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white">
                Saved Travel Plan
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                {formatDate(selectedTrip.created_at)}
              </p>
            </div>

          </div>

          <p className="mb-6 rounded-xl bg-slate-800/70 p-4 text-sm text-slate-300">
            {selectedTrip.query}
          </p>

          <div className="prose prose-invert max-w-none
            prose-headings:text-white
            prose-p:text-slate-300
            prose-li:text-slate-300
            prose-strong:text-white
            prose-a:text-blue-400
            prose-th:text-white
            prose-td:text-slate-300
          ">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                a: ({ ...props }) => (
                  <a
                    {...props}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                ),
              }}
            >
              {result.answer || "No saved answer available."}
            </ReactMarkdown>
          </div>

        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-5xl px-5 py-10 md:px-8">

      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

        <div>

          <div className="mb-2 flex items-center gap-2">

            <Clock className="text-blue-400" size={22} />

            <h2 className="text-2xl font-bold text-white">
              Trip History
            </h2>

          </div>

          <p className="text-sm text-slate-400">
            View and manage your previously generated travel plans.
          </p>

          <p className="mt-2 text-sm text-blue-400">
            {trips.length} {trips.length === 1 ? "Trip" : "Trips"} Saved
          </p>

        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-2">

          <button
            onClick={() => fetchTrips(true)}
            disabled={loading || refreshing || deletingAll}
            className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-300 transition hover:bg-white/10 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />

            Refresh
          </button>

          {trips.length > 0 && (
            <button
              onClick={handleDeleteAll}
              disabled={deletingAll || loading}
              className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-400 hover:bg-red-500/20 disabled:opacity-50"
            >
              <Trash2 size={16} />

              {deletingAll ? "Clearing..." : "Clear All"}
            </button>
          )}

        </div>

      </div>

      {/* Error */}
      {error && (

        <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-400">

          <AlertTriangle size={18} />

          {error}

        </div>

      )}

      {/* Search */}
      {!loading && trips.length > 0 && (

        <div className="relative mb-6">

          <Search
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
          />

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search trips by destination or query..."
            className="w-full rounded-xl border border-white/10 bg-slate-900 py-3 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500"
          />

        </div>

      )}

      {/* Loading */}
      {loading && (

        <div className="py-16 text-center text-slate-400">

          <RefreshCw
            className="mx-auto mb-4 animate-spin text-blue-400"
            size={28}
          />

          Loading your trips...

        </div>

      )}

      {/* Empty State */}
      {!loading && trips.length === 0 && (

        <div className="rounded-2xl border border-white/10 bg-slate-900 p-10 text-center">

          <MapPin
            className="mx-auto mb-4 text-slate-500"
            size={35}
          />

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

      {/* No Search Results */}
      {!loading && trips.length > 0 && filteredTrips.length === 0 && (

        <div className="rounded-2xl border border-white/10 bg-slate-900 p-10 text-center">

          <Search
            className="mx-auto mb-4 text-slate-500"
            size={32}
          />

          <h3 className="font-semibold text-white">
            No matching trips
          </h3>

          <p className="mt-2 text-sm text-slate-400">
            Try searching with a different destination.
          </p>

        </div>

      )}

      {/* Trip Cards */}
      {!loading && filteredTrips.length > 0 && (

        <div className="grid gap-4 md:grid-cols-2">

          {filteredTrips.map((trip) => (

            <div
              key={trip.id}
              className="rounded-2xl border border-white/10 bg-slate-900 p-5 transition hover:border-blue-500/40 hover:bg-slate-900/80"
            >

              <div className="mb-4 flex items-center justify-between">

                <span className="rounded-lg bg-blue-500/10 p-3 text-blue-400">
                  <MapPin size={20} />
                </span>

                <button
                  onClick={() => handleDeleteTrip(trip.id)}
                  disabled={deletingId === trip.id || deletingAll}
                  title="Delete trip"
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                >
                  <Trash2 size={18} />
                </button>

              </div>

              <h3 className="mb-3 line-clamp-2 font-semibold text-white">
                {trip.query || "Travel Plan"}
              </h3>

              <div className="flex items-center gap-2 text-xs text-slate-400">

                <CalendarDays size={14} />

                {formatDate(trip.created_at)}

              </div>

              <button
                onClick={() => setSelectedTrip(trip)}
                className="mt-5 flex items-center gap-2 text-sm font-medium text-blue-400 transition hover:text-blue-300"
              >
                <Sparkles size={16} />

                View Travel Plan

              </button>

            </div>

          ))}

        </div>

      )}

    </section>
  );
}

export default TripHistory;

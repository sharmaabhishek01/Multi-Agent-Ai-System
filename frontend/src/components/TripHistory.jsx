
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
  X,
} from "lucide-react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  getTrips,
  getTrip,
  deleteTrip,
  deleteAllTrips,
} from "../services/api";

function TripHistory({ onBack }) {
  const [trips, setTrips] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [viewingTripId, setViewingTripId] = useState(null);

  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const [deletingId, setDeletingId] = useState(null);
  const [deletingAll, setDeletingAll] = useState(false);

  // Custom confirmation modal state.
  const [confirmModal, setConfirmModal] = useState({
    open: false,
    type: null,
    tripId: null,
  });

  // Fetch all saved trips.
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

  // Search trips.
  const filteredTrips = useMemo(() => {
    const search = searchQuery.trim().toLowerCase();

    if (!search) return trips;

    return trips.filter((trip) =>
      (trip.query || "").toLowerCase().includes(search)
    );
  }, [trips, searchQuery]);

  // Fetch one complete saved travel plan.
  const handleViewTrip = async (tripId) => {
    try {
      setViewingTripId(tripId);
      setError("");

      const response = await getTrip(tripId);

      if (!response.trip) {
        throw new Error("Saved travel plan was not found.");
      }

      setSelectedTrip(response.trip);
    } catch (err) {
      console.error("Fetch saved trip error:", err);

      setError(
        err.response?.data?.detail ||
        err.message ||
        "Unable to load this travel plan."
      );
    } finally {
      setViewingTripId(null);
    }
  };

  // Open confirmation modal.
  const askDeleteConfirmation = (type, tripId = null) => {
    setConfirmModal({
      open: true,
      type,
      tripId,
    });
  };

  // Close confirmation modal.
  const closeConfirmModal = () => {
    if (deletingId || deletingAll) return;

    setConfirmModal({
      open: false,
      type: null,
      tripId: null,
    });
  };

  // Confirm and execute deletion.
  const handleConfirmDelete = async () => {
    const { type, tripId } = confirmModal;

    try {
      setError("");

      if (type === "single") {
        setDeletingId(tripId);

        await deleteTrip(tripId);

        setTrips((previousTrips) =>
          previousTrips.filter((trip) => trip.id !== tripId)
        );

        if (selectedTrip?.id === tripId) {
          setSelectedTrip(null);
        }
      }

      if (type === "all") {
        setDeletingAll(true);

        await deleteAllTrips();

        setTrips([]);
        setSelectedTrip(null);
      }

      setConfirmModal({
        open: false,
        type: null,
        tripId: null,
      });
    } catch (err) {
      console.error("Delete trip error:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to delete your travel history."
      );

      setConfirmModal({
        open: false,
        type: null,
        tripId: null,
      });
    } finally {
      setDeletingId(null);
      setDeletingAll(false);
    }
  };

  // Format saved date.
  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleString();
  };

  const isDeleting = deletingId !== null || deletingAll;

  // ==========================================
  // SELECTED TRIP DETAILS
  // ==========================================

  if (selectedTrip) {
    const result = selectedTrip.result || {};

    return (
      <>
        <section className="mx-auto max-w-5xl px-5 py-10 md:px-8">

          <button
            onClick={() => setSelectedTrip(null)}
            className="mb-6 flex items-center gap-2 text-sm font-medium text-green-700 transition hover:text-green-800"
          >
            <ArrowLeft size={18} />
            Back to Trip History
          </button>

          <div className="mb-5 flex justify-end">
            <button
              onClick={() =>
                askDeleteConfirmation("single", selectedTrip.id)
              }
              disabled={deletingId === selectedTrip.id}
              className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-100 disabled:opacity-50"
            >
              <Trash2 size={16} />
              Delete Trip
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">

            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-green-50 p-3">
                <Plane className="text-green-700" size={24} />
              </div>

              <div>
                <h2 className="text-2xl font-bold text-slate-800">
                  Saved Travel Plan
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {formatDate(selectedTrip.created_at)}
                </p>
              </div>
            </div>

            <p className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-700">
              {selectedTrip.query}
            </p>

            <div
              className="
                prose prose-slate max-w-none
                prose-headings:text-slate-800
                prose-p:text-slate-600
                prose-li:text-slate-600
                prose-strong:text-slate-800
                prose-a:text-green-700
                prose-a:no-underline
                hover:prose-a:underline
                prose-th:text-slate-800
                prose-td:text-slate-600
                prose-td:border-slate-200
                prose-th:border-slate-200
              "
            >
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
                {typeof result.answer === "string"
                  ? result.answer
                  : "No saved answer available."}
              </ReactMarkdown>
            </div>

          </div>
        </section>

        {confirmModal.open && <ConfirmationModal
          type={confirmModal.type}
          loading={isDeleting}
          onCancel={closeConfirmModal}
          onConfirm={handleConfirmDelete}
        />}
      </>
    );
  }

  // ==========================================
  // TRIP HISTORY LIST
  // ==========================================

  return (
    <>
      <section className="mx-auto max-w-5xl px-5 py-10 md:px-8">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

          <div>
            <div className="mb-2 flex items-center gap-2">
              <Clock className="text-green-700" size={22} />

              <h2 className="text-2xl font-bold text-slate-800">
                Trip History
              </h2>
            </div>

            <p className="text-sm text-slate-500">
              View and manage your previously generated travel plans.
            </p>

            <p className="mt-2 text-sm font-medium text-green-700">
              {trips.length} {trips.length === 1 ? "Trip" : "Trips"} Saved
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-2">

            <button
              onClick={() => fetchTrips(true)}
              disabled={loading || refreshing || deletingAll}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>

            {trips.length > 0 && (
              <button
                onClick={() => askDeleteConfirmation("all")}
                disabled={deletingAll || loading}
                className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-100 disabled:opacity-50"
              >
                <Trash2 size={16} />
                Clear All
              </button>
            )}

          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertTriangle size={18} />
            {error}
          </div>
        )}

        {/* Search */}
        {!loading && trips.length > 0 && (
          <div className="relative mb-6">

            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search trips by destination or query..."
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-green-500 focus:ring-2 focus:ring-green-100"
            />

          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="py-16 text-center text-slate-500">
            <RefreshCw
              className="mx-auto mb-4 animate-spin text-green-600"
              size={28}
            />
            Loading your trips...
          </div>
        )}

        {/* Empty State */}
        {!loading && trips.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">

            <MapPin
              className="mx-auto mb-4 text-slate-400"
              size={35}
            />

            <h3 className="text-lg font-semibold text-slate-800">
              No trips found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Generate your first travel plan to see it here.
            </p>

            <button
              onClick={onBack}
              className="mt-5 rounded-xl bg-green-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-green-700"
            >
              Plan a Trip
            </button>

          </div>
        )}

        {/* No Search Results */}
        {!loading && trips.length > 0 && filteredTrips.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">

            <Search
              className="mx-auto mb-4 text-slate-400"
              size={32}
            />

            <h3 className="font-semibold text-slate-800">
              No matching trips
            </h3>

            <p className="mt-2 text-sm text-slate-500">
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
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-green-200 hover:shadow-md"
              >

                <div className="mb-4 flex items-center justify-between">

                  <span className="rounded-lg bg-green-50 p-3 text-green-700">
                    <MapPin size={20} />
                  </span>

                  <button
                    onClick={() =>
                      askDeleteConfirmation("single", trip.id)
                    }
                    disabled={deletingId === trip.id || deletingAll}
                    title="Delete trip"
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                  >
                    <Trash2 size={18} />
                  </button>

                </div>

                <h3 className="mb-3 line-clamp-2 font-semibold text-slate-800">
                  {trip.query || "Travel Plan"}
                </h3>

                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <CalendarDays size={14} />
                  {formatDate(trip.created_at)}
                </div>

                <button
                  onClick={() => handleViewTrip(trip.id)}
                  disabled={viewingTripId !== null}
                  className="mt-5 flex items-center gap-2 text-sm font-semibold text-green-700 transition hover:text-green-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {viewingTripId === trip.id ? (
                    <>
                      <RefreshCw
                        size={16}
                        className="animate-spin"
                      />
                      Loading Travel Plan...
                    </>
                  ) : (
                    <>
                      <Sparkles size={16} />
                      View Travel Plan
                    </>
                  )}
                </button>

              </div>
            ))}

          </div>
        )}

      </section>

      {/* Confirmation Modal */}
      {confirmModal.open && (
        <ConfirmationModal
          type={confirmModal.type}
          loading={isDeleting}
          onCancel={closeConfirmModal}
          onConfirm={handleConfirmDelete}
        />
      )}
    </>
  );
}

// ==========================================
// CUSTOM CONFIRMATION MODAL
// ==========================================

function ConfirmationModal({
  type,
  loading,
  onCancel,
  onConfirm,
}) {
  const isDeleteAll = type === "all";

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 px-4 py-6 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !loading) {
          onCancel();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
        className="w-full max-w-md animate-in zoom-in-95 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl duration-200"
      >
        <div className="mb-5 flex items-start justify-between">

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-red-50 p-3 text-red-600">
              <AlertTriangle size={24} />
            </div>

            <div>
              <h3
                id="delete-modal-title"
                className="text-lg font-bold text-slate-800"
              >
                {isDeleteAll
                  ? "Clear all trip history?"
                  : "Delete this trip?"}
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Confirmation required
              </p>
            </div>
          </div>

          <button
            onClick={onCancel}
            disabled={loading}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
            aria-label="Close confirmation"
          >
            <X size={19} />
          </button>

        </div>

        <p className="mb-6 text-sm leading-6 text-slate-600">
          {isDeleteAll
            ? "Are you sure you want to delete all your saved travel plans? This action cannot be undone."
            : "Are you sure you want to delete this saved travel plan? This action cannot be undone."}
        </p>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

          <button
            onClick={onCancel}
            disabled={loading}
            className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <RefreshCw size={16} className="animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 size={16} />
                {isDeleteAll ? "Yes, Clear All" : "Yes, Delete"}
              </>
            )}
          </button>

        </div>
      </div>
    </div>
  );
}

export default TripHistory;

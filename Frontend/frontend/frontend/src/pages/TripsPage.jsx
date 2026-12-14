import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Luggage, Trash2 } from "lucide-react";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { useTrips } from "@/context/TripsContext";
import { formatDateTime, tripTitle } from "@/lib/format";

export default function TripsPage() {
  const { trips, removeTrip, clearTrips } = useTrips();
  const [confirmId, setConfirmId] = useState(null);
  const [confirmAll, setConfirmAll] = useState(false);

  if (!trips.length) {
    return (
      <EmptyState
        icon={Luggage}
        title="No saved trips yet"
        action={
          <Button as={Link} to="/">
            <Plus size={18} aria-hidden="true" />
            Plan your first trip
          </Button>
        }
      >
        Plans you create are saved in this browser so you can come back to them.
      </EmptyState>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold text-ink">My trips</h1>
          <p className="mt-2 text-ink-2">
            {trips.length} saved in this browser. They aren't stored on the server.
          </p>
        </div>
        <div className="flex gap-2">
          {confirmAll ? (
            <>
              <Button variant="danger" size="sm" onClick={() => { clearTrips(); setConfirmAll(false); }}>
                Delete all {trips.length}
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setConfirmAll(false)}>
                Keep them
              </Button>
            </>
          ) : (
            <Button variant="ghost" size="sm" onClick={() => setConfirmAll(true)}>
              Clear all
            </Button>
          )}
          <Button as={Link} to="/" size="sm">
            <Plus size={16} aria-hidden="true" />
            New trip
          </Button>
        </div>
      </div>

      <ul className="mt-8 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
        {trips.map((trip) => (
          <li key={trip.id} className="flex items-center gap-3 p-4 sm:p-5">
            <Link to={`/trip/${trip.id}`} className="group min-w-0 flex-1">
              <p className="truncate font-display text-lg font-semibold text-ink group-hover:text-brand">
                {tripTitle(trip.query, 90)}
              </p>
              <p className="text-sm text-ink-3">{formatDateTime(trip.createdAt)}</p>
            </Link>

            {confirmId === trip.id ? (
              <div className="flex shrink-0 gap-2">
                <Button variant="danger" size="sm" onClick={() => { removeTrip(trip.id); setConfirmId(null); }}>
                  Delete
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setConfirmId(null)}>
                  Keep
                </Button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmId(trip.id)}
                aria-label={`Delete trip: ${tripTitle(trip.query, 40)}`}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink-3 hover:bg-bad-soft hover:text-bad"
              >
                <Trash2 size={17} aria-hidden="true" />
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useTrips } from "@/context/TripsContext";
import { formatDate, tripTitle } from "@/lib/format";

export default function RecentTrips() {
  const { trips } = useTrips();
  if (!trips.length) return null;

  return (
    <section aria-labelledby="recent-heading" className="mt-12">
      <div className="flex items-baseline justify-between">
        <h2 id="recent-heading" className="font-display text-lg font-bold text-ink">
          Pick up where you left off
        </h2>
        <Link to="/trips" className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:text-brand-strong">
          All trips <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>

      <ul className="mt-3 divide-y divide-line border-y border-line">
        {trips.slice(0, 3).map((trip) => (
          <li key={trip.id}>
            <Link
              to={`/trip/${trip.id}`}
              className="flex items-center justify-between gap-4 py-3 text-ink transition-colors hover:text-brand"
            >
              <span className="min-w-0 truncate font-medium">{tripTitle(trip.query)}</span>
              <span className="shrink-0 text-sm text-ink-3">{formatDate(trip.createdAt)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

import { Plane } from "lucide-react";
import { describeFlightStatus } from "@/lib/parsers";

const TONES = {
  brand: "bg-brand-soft text-brand",
  ok: "bg-ok-soft text-ok",
  warn: "bg-warn-soft text-warn",
  bad: "bg-bad-soft text-bad",
  muted: "bg-surface-2 text-ink-2",
};

function Airport({ name, align = "left" }) {
  return (
    <div className={`min-w-0 ${align === "right" ? "text-right" : ""}`}>
      <p className={`font-semibold break-words ${name ? "text-ink" : "text-ink-3 italic"}`}>
        {name && name !== "Unknown" ? name : "Airport not listed"}
      </p>
    </div>
  );
}

/** A boarding-pass style row: route on the left, status on the tear-off stub. */
export default function FlightTicket({ flight }) {
  const status = describeFlightStatus(flight.status);

  return (
    <li className="relative grid rounded-xl border border-line bg-surface sm:grid-cols-[1fr_10.5rem]">
      {/* tear-off notches, desktop only */}
      <span aria-hidden="true" className="notch notch-top hidden sm:block sm:top-[-9px] sm:right-[10.5rem] sm:translate-x-1/2" />
      <span aria-hidden="true" className="notch notch-bottom hidden sm:block sm:bottom-[-9px] sm:right-[10.5rem] sm:translate-x-1/2" />

      <div className="p-5">
        <p className="text-sm font-semibold text-ink-3">{flight.airline}</p>
        <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <Airport name={flight.departure} />
          <span className="flex items-center gap-2 text-brand" aria-hidden="true">
            <span className="hidden h-px w-6 bg-line sm:block" />
            <Plane size={18} className="rotate-45" />
            <span className="hidden h-px w-6 bg-line sm:block" />
          </span>
          <Airport name={flight.arrival} align="right" />
        </div>
        <p className="sr-only">
          {flight.airline} from {flight.departure || "unknown airport"} to {flight.arrival || "unknown airport"}
        </p>
      </div>

      <div className="flex items-center border-t border-dashed border-line px-5 py-3 sm:justify-center sm:border-t-0 sm:border-l sm:py-5">
        <span className={`rounded-full px-3 py-1 text-sm font-semibold ${TONES[status.tone]}`}>
          {status.label}
        </span>
      </div>
    </li>
  );
}

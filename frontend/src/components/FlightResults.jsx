import {
  Plane,
  MapPin,
  ArrowRight,
  AlertTriangle,
  Clock,
  Hash,
} from "lucide-react";

import SectionHeader from "./SectionHeader";

const ERROR_KEYWORDS = [
  "temporarily unavailable",
  "invalid aviationstack",
  "invalid api key",
  "request limit reached",
  "unable to connect",
  "timed out",
  "subscription does not allow",
  "api key is missing",
];

function getValue(text, label) {
  const escapedLabel = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const match = text.match(new RegExp(`^${escapedLabel}:\\s*(.*)$`, "im"));

  return match && match[1].trim() ? match[1].trim() : "Not available";
}

function formatDateTime(value) {
  if (value === "Not available") return value;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getStatusStyle(status) {
  const s = status.toLowerCase();

  if (s.includes("cancel")) return "border-red-200 bg-red-50 text-red-700";

  if (s.includes("delay") || s.includes("divert") || s.includes("incident")) {
    return "border-amber-200 bg-amber-50 text-amber-700";
  }

  if (s.includes("active") || s.includes("landed")) {
    return "border-green-200 bg-green-50 text-green-700";
  }

  if (s.includes("schedul")) return "border-blue-200 bg-blue-50 text-blue-700";

  return "border-slate-200 bg-slate-50 text-slate-600";
}

function StateCard({ tone, icon: Icon, title, children, footnote }) {
  const tones = {
    neutral: {
      box: "border-slate-200 bg-white",
      icon: "bg-slate-100 text-slate-500",
      title: "text-slate-800",
      text: "text-slate-500",
      foot: "text-slate-400",
    },
    error: {
      box: "border-red-200 bg-red-50",
      icon: "bg-red-100 text-red-600",
      title: "text-red-800",
      text: "text-red-700",
      foot: "text-red-600",
    },
    warning: {
      box: "border-amber-200 bg-amber-50",
      icon: "bg-amber-100 text-amber-700",
      title: "text-amber-900",
      text: "text-amber-800",
      foot: "text-amber-700",
    },
  }[tone];

  return (
    <section className={`rounded-2xl border p-6 shadow-sm ${tones.box}`}>
      <div className="flex items-start gap-4">
        <div className={`shrink-0 rounded-xl p-3 ${tones.icon}`}>
          <Icon size={22} />
        </div>

        <div className="min-w-0">
          <h2 className={`text-lg font-bold ${tones.title}`}>{title}</h2>

          <p className={`mt-2 break-words text-sm leading-6 ${tones.text}`}>
            {children}
          </p>

          {footnote && (
            <p className={`mt-3 text-xs ${tones.foot}`}>{footnote}</p>
          )}
        </div>
      </div>
    </section>
  );
}

function FlightResults({ flightResult }) {
  // Empty / invalid response
  if (typeof flightResult !== "string" || !flightResult.trim()) {
    return (
      <StateCard tone="neutral" icon={Plane} title="Flight Information">
        No flight information was returned for this travel request. You can
        still continue planning your trip.
      </StateCard>
    );
  }

  // API error
  const isApiError = ERROR_KEYWORDS.some((keyword) =>
    flightResult.toLowerCase().includes(keyword)
  );

  if (isApiError) {
    return (
      <StateCard
        tone="error"
        icon={AlertTriangle}
        title="Flight Search Unavailable"
        footnote="You can still use your travel itinerary and other trip details."
      >
        {flightResult}
      </StateCard>
    );
  }

  // Extract individual flight records
  const flights = flightResult
    .split(/(?=Flight\s+\d+\s*\n)/i)
    .filter((section) => /^Flight\s+\d+/i.test(section.trim()))
    .map((section) => ({
      airline: getValue(section, "Airline"),
      flightNumber: getValue(section, "Flight Number"),
      departureAirport: getValue(section, "Departure Airport"),
      departureIata: getValue(section, "Departure IATA"),
      arrivalAirport: getValue(section, "Arrival Airport"),
      arrivalIata: getValue(section, "Arrival IATA"),
      departureTime: getValue(section, "Departure Time"),
      arrivalTime: getValue(section, "Arrival Time"),
      status: getValue(section, "Status"),
    }));

  if (flights.length === 0) {
    return (
      <StateCard
        tone="warning"
        icon={Plane}
        title="No Flight Records Found"
        footnote="Try another route or check flight information closer to your travel date."
      >
        {flightResult}
      </StateCard>
    );
  }

  return (
    <section>
      <SectionHeader
        icon={Plane}
        title="Flight Search Results"
        subtitle={`${flights.length} flight ${
          flights.length === 1 ? "record" : "records"
        } returned`}
        badge="Live Flight Records"
      />

      <div className="space-y-4">
        {flights.map((flight, index) => (
          <article
            key={`${flight.flightNumber}-${index}`}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-green-300 hover:shadow-md"
          >
            {/* Airline + status */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-green-50 p-3 text-green-700">
                  <Plane size={20} />
                </div>

                <div>
                  <h3 className="font-semibold text-slate-900">
                    {flight.airline}
                  </h3>

                  <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                    <Hash size={12} />
                    {flight.flightNumber}
                  </p>
                </div>
              </div>

              <span
                className={`rounded-full border px-3 py-1 text-xs font-medium capitalize ${getStatusStyle(
                  flight.status
                )}`}
              >
                {flight.status}
              </span>
            </div>

            {/* Route */}
            <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-3">
              <div className="min-w-0">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Departure
                </p>

                <div className="flex items-start gap-2">
                  <MapPin size={17} className="mt-0.5 shrink-0 text-green-600" />

                  <div className="min-w-0">
                    <p className="break-words text-sm font-semibold text-slate-800">
                      {flight.departureAirport}
                    </p>

                    <p className="mt-0.5 text-xs font-bold tracking-wide text-green-700">
                      {flight.departureIata}
                    </p>
                  </div>
                </div>

                <p className="mt-3 flex items-center gap-2 text-xs text-slate-600">
                  <Clock size={15} className="shrink-0 text-slate-400" />
                  {formatDateTime(flight.departureTime)}
                </p>
              </div>

              <div className="flex h-full items-center pt-6">
                <ArrowRight size={22} className="text-green-500" />
              </div>

              <div className="min-w-0">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Arrival
                </p>

                <div className="flex items-start gap-2">
                  <MapPin size={17} className="mt-0.5 shrink-0 text-green-600" />

                  <div className="min-w-0">
                    <p className="break-words text-sm font-semibold text-slate-800">
                      {flight.arrivalAirport}
                    </p>

                    <p className="mt-0.5 text-xs font-bold tracking-wide text-green-700">
                      {flight.arrivalIata}
                    </p>
                  </div>
                </div>

                <p className="mt-3 flex items-center gap-2 text-xs text-slate-600">
                  <Clock size={15} className="shrink-0 text-slate-400" />
                  {formatDateTime(flight.arrivalTime)}
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
        <AlertTriangle size={19} className="mt-0.5 shrink-0 text-amber-600" />

        <p>
          These are real-time flight records, not confirmed future booking
          options. Verify flight schedules, fares and availability before
          booking.
        </p>
      </div>
    </section>
  );
}

export default FlightResults;

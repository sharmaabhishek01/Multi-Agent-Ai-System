
import {
  Plane,
  MapPin,
  ArrowRight,
  AlertTriangle,
  Clock,
  Hash,
} from "lucide-react";

function FlightResults({ flightResult, loading = false }) {

  // 1. Loading state
  if (loading) {
    return (
      <section className="mt-10">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-green-100 p-3 text-green-700">
            <Plane size={23} />
          </div>

          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Searching Flights
            </h2>
            <p className="text-sm text-slate-500">
              Finding available flight information...
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="mb-6 flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl bg-slate-200" />

                <div className="flex-1 space-y-2">
                  <div className="h-4 w-32 rounded bg-slate-200" />
                  <div className="h-3 w-20 rounded bg-slate-100" />
                </div>

                <div className="h-6 w-20 rounded-full bg-slate-200" />
              </div>

              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                <div className="space-y-3">
                  <div className="h-3 w-20 rounded bg-slate-100" />
                  <div className="h-4 w-32 rounded bg-slate-200" />
                  <div className="h-3 w-24 rounded bg-slate-100" />
                </div>

                <ArrowRight className="text-slate-300" size={22} />

                <div className="space-y-3">
                  <div className="h-3 w-20 rounded bg-slate-100" />
                  <div className="h-4 w-32 rounded bg-slate-200" />
                  <div className="h-3 w-24 rounded bg-slate-100" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  // 2. Empty response state
  if (!flightResult || !flightResult.trim()) {
    return (
      <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-slate-100 p-3 text-slate-500">
            <Plane size={23} />
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-800">
              Flight Information
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              No flight information was returned for this travel request.
              You can still continue planning your trip.
            </p>
          </div>
        </div>
      </section>
    );
  }

  // 3. Extract individual flight records
  const flightSections = flightResult
    .split(/(?=Flight\s+\d+\s*\n)/i)
    .filter((section) => /^Flight\s+\d+/i.test(section.trim()));

  const getValue = (text, label) => {
    const escapedLabel = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const match = text.match(
      new RegExp(`^${escapedLabel}:\\s*(.*)$`, "im")
    );

    return match && match[1].trim()
      ? match[1].trim()
      : "Not available";
  };

  const flights = flightSections.map((section) => ({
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

  // 4. API error state
  const errorKeywords = [
    "temporarily unavailable",
    "invalid aviationstack",
    "invalid api key",
    "request limit reached",
    "unable to connect",
    "timed out",
    "subscription does not allow",
    "api key is missing",
  ];

  const isApiError = errorKeywords.some((keyword) =>
    flightResult.toLowerCase().includes(keyword)
  );

  if (isApiError) {
    return (
      <section className="mt-10 rounded-2xl border border-red-200 bg-red-50 p-6">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-red-100 p-3 text-red-600">
            <AlertTriangle size={23} />
          </div>

          <div>
            <h2 className="text-xl font-bold text-red-800">
              Flight Search Unavailable
            </h2>

            <p className="mt-2 text-sm leading-6 text-red-700">
              {flightResult}
            </p>

            <p className="mt-3 text-xs text-red-600">
              You can still use your travel itinerary and other trip details.
            </p>
          </div>
        </div>
      </section>
    );
  }

  // 5. No matching flight records
  if (flights.length === 0) {
    return (
      <section className="mt-10 rounded-2xl border border-amber-200 bg-amber-50 p-6">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-amber-100 p-3 text-amber-700">
            <Plane size={23} />
          </div>

          <div>
            <h2 className="text-xl font-bold text-amber-900">
              No Flight Records Found
            </h2>

            <p className="mt-2 text-sm leading-6 text-amber-800">
              {flightResult}
            </p>

            <p className="mt-3 text-xs text-amber-700">
              Try another route or check flight information closer to your
              travel date.
            </p>
          </div>
        </div>
      </section>
    );
  }

  // 6. Format date and time
  const formatDateTime = (value) => {
    if (value === "Not available") return value;

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  // 7. Successful flight results
  return (
    <section className="mt-10">

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-green-100 p-3 text-green-700">
            <Plane size={23} />
          </div>

          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Flight Search Results
            </h2>

            <p className="text-sm text-slate-500">
              {flights.length} flight records returned
            </p>
          </div>
        </div>

        <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
          Live Flight Records
        </span>
      </div>

      <div className="space-y-4">

        {flights.map((flight, index) => (
          <div
            key={`${flight.flightNumber}-${index}`}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-green-300 hover:shadow-md"
          >

            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-green-50 p-3 text-green-700">
                  <Plane size={21} />
                </div>

                <div>
                  <h3 className="font-semibold text-slate-800">
                    {flight.airline}
                  </h3>

                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                    <Hash size={12} />
                    {flight.flightNumber}
                  </p>
                </div>
              </div>

              <span className="rounded-full border border-green-100 bg-green-50 px-3 py-1 text-xs font-medium capitalize text-green-700">
                {flight.status}
              </span>
            </div>

            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">

              <div className="min-w-0">
                <p className="mb-2 text-xs font-medium text-slate-400">
                  Departure
                </p>

                <div className="flex items-start gap-2">
                  <MapPin size={17} className="mt-1 shrink-0 text-green-600" />

                  <div className="min-w-0">
                    <p className="break-words text-sm font-semibold text-slate-800">
                      {flight.departureAirport}
                    </p>

                    <p className="mt-1 text-xs font-bold text-green-700">
                      {flight.departureIata}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-start gap-2">
                  <Clock size={16} className="mt-0.5 shrink-0 text-slate-400" />

                  <p className="text-xs text-slate-600">
                    {formatDateTime(flight.departureTime)}
                  </p>
                </div>
              </div>

              <ArrowRight size={23} className="text-green-500" />

              <div className="min-w-0">
                <p className="mb-2 text-xs font-medium text-slate-400">
                  Arrival
                </p>

                <div className="flex items-start gap-2">
                  <MapPin size={17} className="mt-1 shrink-0 text-green-600" />

                  <div className="min-w-0">
                    <p className="break-words text-sm font-semibold text-slate-800">
                      {flight.arrivalAirport}
                    </p>

                    <p className="mt-1 text-xs font-bold text-green-700">
                      {flight.arrivalIata}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-start gap-2">
                  <Clock size={16} className="mt-0.5 shrink-0 text-slate-400" />

                  <p className="text-xs text-slate-600">
                    {formatDateTime(flight.arrivalTime)}
                  </p>
                </div>
              </div>

            </div>
          </div>
        ))}

      </div>

      <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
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

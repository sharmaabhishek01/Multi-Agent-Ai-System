
import {
  Plane,
  MapPin,
  ArrowRight,
  Info,
  AlertTriangle,
} from "lucide-react";

function FlightResults({ flightResult }) {
  if (!flightResult || !flightResult.trim()) return null;

  const flights = flightResult
    .split(/\n\s*\n/)
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => {
      const getValue = (label) => {
        const match = item.match(
          new RegExp(`^${label}:\\s*(.+)$`, "mi")
        );

        return match ? match[1].trim() : "Not available";
      };

      return {
        airline: getValue("Airline"),
        departure: getValue("Departure"),
        arrival: getValue("Arrival"),
        status: getValue("Status"),
      };
    });

  return (
    <section className="mt-10">
      <div className="mb-6 flex items-center gap-3">
        <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
          <Plane size={23} />
        </div>

        <div>
          <h2 className="text-2xl font-bold text-white">
            Flight Search Results
          </h2>

          <p className="text-sm text-slate-400">
            {flights.length} flight records returned
          </p>
        </div>
      </div>

      {flights.length > 0 ? (
        <div className="space-y-4">
          {flights.map((flight, index) => (
            <div
              key={index}
              className="rounded-2xl border border-white/10 bg-slate-900 p-5 transition hover:border-blue-500/40"
            >
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
                    <Plane size={21} />
                  </div>

                  <div>
                    <h3 className="font-semibold text-white">
                      {flight.airline}
                    </h3>

                    <p className="text-xs text-slate-500">
                      Flight record #{index + 1}
                    </p>
                  </div>
                </div>

                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
                  {flight.status}
                </span>
              </div>

              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                <div>
                  <p className="mb-2 text-xs text-slate-500">
                    Departure
                  </p>

                  <div className="flex items-start gap-2">
                    <MapPin
                      size={17}
                      className="mt-1 shrink-0 text-blue-400"
                    />

                    <p className="text-sm font-medium text-slate-200">
                      {flight.departure}
                    </p>
                  </div>
                </div>

                <ArrowRight
                  size={22}
                  className="text-slate-500"
                />

                <div>
                  <p className="mb-2 text-xs text-slate-500">
                    Arrival
                  </p>

                  <div className="flex items-start gap-2">
                    <MapPin
                      size={17}
                      className="mt-1 shrink-0 text-emerald-400"
                    />

                    <p className="text-sm font-medium text-slate-200">
                      {flight.arrival}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-white/10 bg-slate-900 p-5 text-slate-400">
          No flight records found.
        </div>
      )}

      <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-300">
        <AlertTriangle size={19} className="mt-0.5 shrink-0" />

        <p>
          These are search records, not confirmed bookable flights.
          Verify the requested route, travel dates, fares and
          availability before booking.
        </p>
      </div>
    </section>
  );
}

export default FlightResults;


import { Plane, MapPin, ArrowRight, Info } from "lucide-react";

function FlightResults({ flightResult }) {
  if (!flightResult) return null;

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
    <section className="mt-8">
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
          <Plane size={22} />
        </div>

        <div>
          <h2 className="text-xl font-bold text-white">
            Flight Search Results
          </h2>
          <p className="text-sm text-slate-400">
            {flights.length} flight records returned by AI
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {flights.map((flight, index) => (
          <div
            key={index}
            className="rounded-2xl border border-white/10 bg-slate-900 p-5 transition hover:border-blue-500/40"
          >
            <div className="mb-5 flex items-center justify-between">
              <h3 className="font-semibold text-white">
                {flight.airline}
              </h3>

              <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-400">
                {flight.status}
              </span>
            </div>

            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="mb-2 text-xs text-slate-500">
                  Departure
                </p>

                <div className="flex items-center gap-2 text-slate-300">
                  <MapPin size={16} className="text-blue-400" />
                  {flight.departure}
                </div>
              </div>

              <ArrowRight
                size={22}
                className="hidden text-slate-500 sm:block"
              />

              <div>
                <p className="mb-2 text-xs text-slate-500">
                  Arrival
                </p>

                <div className="flex items-center gap-2 text-slate-300">
                  <MapPin size={16} className="text-blue-400" />
                  {flight.arrival}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-300">
        <Info size={18} className="mt-0.5 shrink-0" />
        These are search records, not confirmed bookable flights.
        Verify route, dates, prices, and availability before booking.
      </div>
    </section>
  );
}

export default FlightResults;

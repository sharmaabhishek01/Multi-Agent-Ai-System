
import {
  Plane,
  MapPin,
  ArrowRight,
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

      {/* Section Header */}
      <div className="mb-6 flex items-center gap-3">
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

      {/* Flight Cards */}
      {flights.length > 0 ? (
        <div className="space-y-4">

          {flights.map((flight, index) => (
            <div
              key={index}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-green-300 hover:shadow-md"
            >

              {/* Airline Information */}
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-green-50 p-3 text-green-700">
                    <Plane size={21} />
                  </div>

                  <div>
                    <h3 className="font-semibold text-slate-800">
                      {flight.airline}
                    </h3>

                    <p className="text-xs text-slate-400">
                      Flight record #{index + 1}
                    </p>
                  </div>
                </div>

                <span className="rounded-full border border-green-100 bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                  {flight.status}
                </span>

              </div>

              {/* Route Information */}
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">

                <div className="min-w-0">
                  <p className="mb-2 text-xs font-medium text-slate-400">
                    Departure
                  </p>

                  <div className="flex items-start gap-2">
                    <MapPin
                      size={17}
                      className="mt-1 shrink-0 text-green-600"
                    />

                    <p className="break-words text-sm font-medium text-slate-700">
                      {flight.departure}
                    </p>
                  </div>
                </div>

                <ArrowRight
                  size={22}
                  className="text-green-500"
                />

                <div className="min-w-0">
                  <p className="mb-2 text-xs font-medium text-slate-400">
                    Arrival
                  </p>

                  <div className="flex items-start gap-2">
                    <MapPin
                      size={17}
                      className="mt-1 shrink-0 text-green-600"
                    />

                    <p className="break-words text-sm font-medium text-slate-700">
                      {flight.arrival}
                    </p>
                  </div>
                </div>

              </div>

            </div>
          ))}

        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-5 text-slate-500 shadow-sm">
          No flight records found.
        </div>
      )}

      {/* Important Notice */}
      <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        <AlertTriangle size={19} className="mt-0.5 shrink-0 text-amber-600" />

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

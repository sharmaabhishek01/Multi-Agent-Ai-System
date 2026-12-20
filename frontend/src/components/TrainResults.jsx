
import {
  Train,
  Clock,
  MapPin,
  IndianRupee,
  CalendarDays,
  CheckCircle2,
  AlertCircle,
  Utensils,
} from "lucide-react";

function formatDuration(minutes) {
  if (!Number.isFinite(minutes)) return "N/A";

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return `${hours}h ${remainingMinutes}m`;
}

function getStatusStyle(status) {
  switch (status?.toUpperCase()) {
    case "AVAILABLE":
      return "bg-green-500/10 text-green-400 border-green-500/20";
    case "RAC":
      return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
    case "WAITLIST":
      return "bg-red-500/10 text-red-400 border-red-500/20";
    default:
      return "bg-slate-700 text-slate-300 border-slate-600";
  }
}

function TrainResults({ trainResult }) {
  if (!trainResult) return null;

  const trains = trainResult.trains || [];

  if (!trainResult.success) {
    return (
      <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
        <div className="flex items-center gap-2 text-amber-400">
          <AlertCircle size={20} />
          <h3 className="font-semibold">Train information unavailable</h3>
        </div>
        <p className="mt-2 text-sm text-slate-400">
          {trainResult.message || "Unable to retrieve train information."}
        </p>
      </div>
    );
  }

  return (
    <section className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
            <Train size={23} />
          </div>

          <div>
            <h2 className="text-xl font-bold text-white">
              Train Options
            </h2>
            <p className="text-sm text-slate-400">
              {trainResult.requested_from_city || trainResult.from_station}
              {" → "}
              {trainResult.requested_to_city || trainResult.to_station}
            </p>
          </div>
        </div>

        <span className="rounded-full bg-blue-500/10 px-3 py-1 text-sm text-blue-400">
          {trains.length} trains found
        </span>
      </div>

      {/* Journey date */}
      <div className="flex items-center gap-2 text-sm text-slate-400">
        <CalendarDays size={16} />
        Journey date: {trainResult.journey_date || "Not available"}
      </div>

      {/* Train cards */}
      {trains.length === 0 ? (
        <div className="rounded-xl border border-slate-700 bg-slate-900 p-6 text-center">
          <Train size={30} className="mx-auto text-slate-500" />
          <p className="mt-3 font-medium text-white">
            No matching trains found
          </p>
          <p className="mt-1 text-sm text-slate-400">
            Try another date or station.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {trains.map((train) => (
            <article
              key={train.train_number}
              className="rounded-2xl border border-slate-700 bg-slate-900 p-5 transition hover:border-blue-500/50"
            >
              {/* Train name */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-white">
                    {train.extended_train_name || train.train_name}
                  </h3>
                  <p className="mt-1 text-sm text-slate-400">
                    {train.train_name} · #{train.train_number}
                  </p>
                </div>

                <span className="rounded-lg bg-slate-800 px-3 py-1 text-xs text-slate-300">
                  {train.train_type || "Train"}
                </span>
              </div>

              {/* Route and timing */}
              <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                <div>
                  <p className="text-2xl font-bold text-white">
                    {train.departure_time || "--:--"}
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-300">
                    {train.from_station_code}
                  </p>
                  <p className="text-xs text-slate-500">
                    {train.from_station_name}
                  </p>
                </div>

                <div className="flex flex-col items-center gap-1 text-slate-500">
                  <span className="text-xs">
                    {formatDuration(train.duration_minutes)}
                  </span>
                  <div className="flex w-16 items-center">
                    <div className="h-px flex-1 bg-slate-600" />
                    <Train size={17} className="mx-1 text-blue-400" />
                    <div className="h-px flex-1 bg-slate-600" />
                  </div>
                  <span className="text-xs">
                    {train.distance_km
                      ? `${train.distance_km} km`
                      : ""}
                  </span>
                </div>

                <div className="text-right">
                  <p className="text-2xl font-bold text-white">
                    {train.arrival_time || "--:--"}
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-300">
                    {train.to_station_code}
                  </p>
                  <p className="text-xs text-slate-500">
                    {train.to_station_name}
                  </p>
                </div>
              </div>

              {/* Additional information */}
              <div className="mt-5 flex flex-wrap gap-4 border-t border-slate-700 pt-4 text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <Clock size={14} />
                  {formatDuration(train.duration_minutes)}
                </span>

                <span className="flex items-center gap-1">
                  <MapPin size={14} />
                  {train.distance_km || "N/A"} km
                </span>

                <span className="flex items-center gap-1">
                  <Utensils size={14} />
                  {train.has_pantry ? "Pantry available" : "No pantry"}
                </span>
              </div>

              {/* Running days */}
              {train.running_days?.length > 0 && (
                <div className="mt-4">
                  <p className="mb-2 text-xs font-medium text-slate-400">
                    Running days
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {train.running_days.map((day) => (
                      <span
                        key={day}
                        className="rounded-md bg-slate-800 px-2 py-1 text-xs text-slate-300"
                      >
                        {day}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Classes */}
              {train.classes?.length > 0 && (
                <div className="mt-4">
                  <p className="mb-2 text-xs font-medium text-slate-400">
                    Available classes
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {train.classes.map((classCode) => (
                      <span
                        key={classCode}
                        className="rounded-md border border-slate-700 bg-slate-800 px-3 py-1 text-xs text-slate-300"
                      >
                        {classCode}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Availability and fares */}
              {train.availability_summary?.length > 0 && (
                <div className="mt-5 border-t border-slate-700 pt-4">
                  <h4 className="mb-3 text-sm font-semibold text-white">
                    Seat availability & fares
                  </h4>

                  <div className="space-y-2">
                    {train.availability_summary.map((item) => (
                      <div
                        key={item.class_code}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-800/70 p-3"
                      >
                        <div>
                          <p className="text-sm font-semibold text-white">
                            {item.class_code}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {item.text || item.status || "Status unavailable"}
                          </p>
                        </div>

                        <div className="flex items-center gap-3">
                          <span
                            className={`rounded-full border px-2 py-1 text-xs ${getStatusStyle(item.status)}`}
                          >
                            {item.status || "UNKNOWN"}
                          </span>

                          {item.fare != null && (
                            <span className="flex items-center text-sm font-semibold text-white">
                              <IndianRupee size={14} />
                              {item.fare}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {/* Rejected train information */}
      {trainResult.rejected_count > 0 && (
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
          <div className="flex items-center gap-2 text-amber-400">
            <AlertCircle size={18} />
            <p className="text-sm font-semibold">
              {trainResult.rejected_count} train result(s) excluded
            </p>
          </div>
          <p className="mt-2 text-xs text-slate-400">
            Some API results did not match your requested destination
            and were excluded from the displayed trains.
          </p>
        </div>
      )}

      <p className="text-xs text-slate-500">
        Train availability and fares can change. Verify the latest details
        before booking.
      </p>
    </section>
  );
}

export default TrainResults;

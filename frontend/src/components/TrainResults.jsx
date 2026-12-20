import {
  Train,
  Clock,
  MapPin,
  IndianRupee,
  CalendarDays,
  AlertCircle,
  Utensils,
  Armchair,
  TicketCheck,
} from "lucide-react";

import SectionHeader from "./SectionHeader";

function formatDuration(minutes) {
  const value = Number(minutes);

  if (!Number.isFinite(value) || value <= 0) return "N/A";

  const hours = Math.floor(value / 60);
  const remainingMinutes = Math.round(value % 60);

  return `${hours}h ${remainingMinutes}m`;
}

function formatJourneyDate(value) {
  if (!value) return "Not available";

  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value));

  if (!match) return String(value);

  const date = new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3])
  );

  return date.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getStatusStyle(status) {
  const s = String(status ?? "").toUpperCase();

  if (s.includes("AVAIL")) return "border-green-200 bg-green-50 text-green-700";
  if (s.includes("RAC")) return "border-amber-200 bg-amber-50 text-amber-700";

  if (s.includes("WAIT") || s.startsWith("WL") || s.includes("REGRET")) {
    return "border-red-200 bg-red-50 text-red-700";
  }

  return "border-slate-200 bg-slate-50 text-slate-600";
}

function Chip({ icon: Icon, children }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600">
      <Icon size={14} className="text-green-600" />
      {children}
    </span>
  );
}

function TrainResults({ trainResult }) {
  if (!trainResult || typeof trainResult !== "object") return null;

  const trains = Array.isArray(trainResult.trains) ? trainResult.trains : [];

  // API / lookup failed
  if (!trainResult.success) {
    return (
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="shrink-0 rounded-xl bg-amber-100 p-3 text-amber-700">
            <AlertCircle size={22} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-amber-900">
              Train information unavailable
            </h2>

            <p className="mt-2 text-sm leading-6 text-amber-800">
              {trainResult.message || "Unable to retrieve train information."}
            </p>
          </div>
        </div>
      </section>
    );
  }

  const route = [
    trainResult.requested_from_city || trainResult.from_station,
    trainResult.requested_to_city || trainResult.to_station,
  ]
    .filter(Boolean)
    .join(" → ");

  return (
    <section>
      <SectionHeader
        icon={Train}
        title="Train Options"
        subtitle={route || undefined}
        badge={`${trains.length} ${trains.length === 1 ? "train" : "trains"} found`}
      />

      <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm text-slate-600 shadow-sm">
        <CalendarDays size={16} className="text-green-600" />
        Journey date:
        <span className="font-semibold text-slate-800">
          {formatJourneyDate(trainResult.journey_date)}
        </span>
      </div>

      {trains.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <Train size={30} className="mx-auto text-slate-400" />

          <p className="mt-3 font-semibold text-slate-800">
            No matching trains found
          </p>

          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-slate-500">
            {trainResult.message || "Try another date or station."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {trains.map((train, index) => (
            <article
              key={`${train.train_number}-${index}`}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-green-300 hover:shadow-md"
            >
              {/* Train name */}
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 bg-gradient-to-r from-green-50/70 to-white px-5 py-4">
                <div className="min-w-0">
                  <h3 className="break-words text-lg font-semibold text-slate-900">
                    {train.extended_train_name || train.train_name}
                  </h3>

                  <p className="mt-0.5 text-sm text-slate-500">
                    {train.train_name} · #{train.train_number}
                  </p>
                </div>

                <span className="rounded-full border border-green-100 bg-white px-3 py-1 text-xs font-semibold text-green-700">
                  {train.train_type || "Train"}
                </span>
              </div>

              <div className="p-5">
                {/* Route and timing */}
                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                  <div className="min-w-0">
                    <p className="text-2xl font-bold text-slate-900">
                      {train.departure_time || "--:--"}
                    </p>

                    <p className="mt-1 text-sm font-semibold text-green-700">
                      {train.from_station_code}
                    </p>

                    <p className="break-words text-xs text-slate-500">
                      {train.from_station_name}
                    </p>
                  </div>

                  <div className="flex flex-col items-center gap-1 text-slate-500">
                    <span className="text-xs font-medium">
                      {formatDuration(train.duration_minutes)}
                    </span>

                    <div className="flex w-16 items-center sm:w-24">
                      <div className="h-px flex-1 bg-slate-300" />
                      <Train size={17} className="mx-1 text-green-600" />
                      <div className="h-px flex-1 bg-slate-300" />
                    </div>

                    <span className="text-xs">
                      {train.distance_km ? `${train.distance_km} km` : ""}
                    </span>
                  </div>

                  <div className="min-w-0 text-right">
                    <p className="text-2xl font-bold text-slate-900">
                      {train.arrival_time || "--:--"}
                    </p>

                    <p className="mt-1 text-sm font-semibold text-green-700">
                      {train.to_station_code}
                    </p>

                    <p className="break-words text-xs text-slate-500">
                      {train.to_station_name}
                    </p>
                  </div>
                </div>

                {/* Quick facts */}
                <div className="mt-5 flex flex-wrap gap-2">
                  <Chip icon={Clock}>{formatDuration(train.duration_minutes)}</Chip>

                  <Chip icon={MapPin}>
                    {train.distance_km ? `${train.distance_km} km` : "Distance N/A"}
                  </Chip>

                  <Chip icon={Utensils}>
                    {train.has_pantry ? "Pantry available" : "No pantry"}
                  </Chip>
                </div>

                {/* Running days */}
                {train.running_days?.length > 0 && (
                  <div className="mt-5">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Running days
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {train.running_days.map((day) => (
                        <span
                          key={day}
                          className="rounded-md border border-green-100 bg-green-50 px-2 py-1 text-xs font-medium text-green-700"
                        >
                          {day}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Classes */}
                {train.classes?.length > 0 && (
                  <div className="mt-5">
                    <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                      <Armchair size={13} />
                      Available classes
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {train.classes.map((classCode) => (
                        <span
                          key={classCode}
                          className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700"
                        >
                          {classCode}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Availability and fares */}
                {train.availability_summary?.length > 0 && (
                  <div className="mt-5 border-t border-slate-100 pt-5">
                    <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900">
                      <TicketCheck size={17} className="text-green-600" />
                      Seat availability &amp; fares
                    </h4>

                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {train.availability_summary.map((item, itemIndex) => (
                        <div
                          key={`${item.class_code}-${itemIndex}`}
                          className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900">
                              {item.class_code}
                            </p>

                            <p className="mt-0.5 break-words text-xs text-slate-500">
                              {item.text || item.status || "Status unavailable"}
                            </p>
                          </div>

                          <div className="flex shrink-0 flex-col items-end gap-1.5">
                            <span
                              className={`rounded-full border px-2 py-0.5 text-xs font-medium ${getStatusStyle(
                                item.status
                              )}`}
                            >
                              {item.status || "UNKNOWN"}
                            </span>

                            {item.fare != null && (
                              <span className="flex items-center text-sm font-bold text-slate-900">
                                <IndianRupee size={14} />
                                {Number(item.fare).toLocaleString("en-IN")}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Excluded results */}
      {trainResult.rejected_count > 0 && (
        <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-center gap-2 text-amber-800">
            <AlertCircle size={18} />

            <p className="text-sm font-semibold">
              {trainResult.rejected_count} train result(s) excluded
            </p>
          </div>

          <p className="mt-2 text-xs leading-5 text-amber-700">
            Some API results did not match your requested destination and were
            excluded from the displayed trains.
          </p>
        </div>
      )}

      <p className="mt-4 text-xs leading-5 text-slate-500">
        Train availability and fares can change. Verify the latest details
        before booking.
      </p>
    </section>
  );
}

export default TrainResults;

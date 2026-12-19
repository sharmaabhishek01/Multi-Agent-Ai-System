
import {
  MapPin,
  Plane,
  CalendarDays,
  Users,
  Wallet,
  Moon,
  Sun,
  Sparkles,
} from "lucide-react";

function formatDate(dateString) {
  if (!dateString) return "Not specified";

  const [year, month, day] = dateString.split("-").map(Number);

  if (!year || !month || !day) return "Not specified";

  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function TripOverview({ tripDetails }) {
  if (!tripDetails) return null;

  const {
    destination,
    departureCity,
    startDate,
    endDate,
    travelers,
    budget,
    preferences,
  } = tripDetails;

  const start = startDate
    ? new Date(`${startDate}T00:00:00`)
    : null;

  const end = endDate
    ? new Date(`${endDate}T00:00:00`)
    : null;

  const validDates =
    start &&
    end &&
    !Number.isNaN(start.getTime()) &&
    !Number.isNaN(end.getTime()) &&
    end >= start;

  const days = validDates
    ? Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1
    : null;

  const nights = validDates ? Math.max(0, days - 1) : null;

  const details = [
    {
      label: "Travelers",
      value: travelers
        ? `${travelers} ${Number(travelers) === 1 ? "Traveler" : "Travelers"}`
        : "Not specified",
      icon: Users,
    },
    {
      label: "Total Budget",
      value: budget || "Not specified",
      icon: Wallet,
    },
    {
      label: "Duration",
      value:
        days !== null
          ? `${days} Days / ${nights} Nights`
          : "Not specified",
      icon: Moon,
    },
  ];

  return (
    <section className="mb-8 overflow-hidden rounded-2xl border border-green-100 bg-white shadow-sm">
      {/* Header */}
      <div className="border-b border-green-100 bg-gradient-to-r from-green-50 to-white px-5 py-5 sm:px-7">
        <div className="flex items-center gap-2">
          <MapPin size={19} className="text-green-600" />

          <h3 className="text-lg font-bold text-slate-900">
            Your Trip Overview
          </h3>
        </div>

        <p className="mt-1 text-sm text-slate-500">
          Here's a summary of your planned journey.
        </p>
      </div>

      <div className="p-5 sm:p-7">
        {/* Route */}
        <div className="mb-7 grid grid-cols-1 gap-5 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-400">
              From
            </p>

            <div className="flex items-center gap-2">
              <Plane size={19} className="shrink-0 text-green-600" />

              <h4 className="break-words text-lg font-semibold text-slate-800">
                {departureCity || "Not specified"}
              </h4>
            </div>
          </div>

          <div className="flex items-center justify-center">
            <div className="hidden w-12 border-t-2 border-dashed border-green-300 sm:block" />
            <div className="rounded-full bg-green-50 p-3">
              <Plane size={20} className="text-green-700" />
            </div>
            <div className="hidden w-12 border-t-2 border-dashed border-green-300 sm:block" />
          </div>

          <div className="rounded-xl bg-green-50 p-4">
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-green-700">
              Destination
            </p>

            <div className="flex items-center gap-2">
              <MapPin size={19} className="shrink-0 text-green-600" />

              <h4 className="break-words text-lg font-semibold text-slate-800">
                {destination || "Not specified"}
              </h4>
            </div>
          </div>
        </div>

        {/* Travel Dates */}
        <div className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4">
          <CalendarDays size={21} className="shrink-0 text-green-600" />

          <div>
            <p className="text-xs text-slate-400">
              Travel Dates
            </p>

            <p className="text-sm font-semibold text-slate-800">
              {formatDate(startDate)} – {formatDate(endDate)}
            </p>
          </div>
        </div>

        {/* Trip Details */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {details.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-xl border border-slate-100 bg-white p-4 transition hover:border-green-200 hover:shadow-sm"
              >
                <div className="mb-3 flex items-center gap-2">
                  <Icon size={17} className="text-green-600" />

                  <span className="text-xs font-medium text-slate-500">
                    {item.label}
                  </span>
                </div>

                <p className="break-words text-base font-semibold text-slate-800">
                  {item.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* Preferences */}
        {preferences && (
          <div className="mt-5 rounded-xl border border-purple-100 bg-purple-50/50 p-4">
            <div className="mb-2 flex items-center gap-2">
              <Sparkles size={17} className="text-purple-600" />

              <h4 className="text-sm font-semibold text-slate-800">
                Travel Preferences
              </h4>
            </div>

            <p className="text-sm leading-6 text-slate-600">
              {preferences}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export default TripOverview;

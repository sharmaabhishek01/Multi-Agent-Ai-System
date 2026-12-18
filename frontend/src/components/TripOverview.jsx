
import {
  MapPin,
  Plane,
  CalendarDays,
  Users,
  Wallet,
  Moon,
} from "lucide-react";

function formatDate(dateString) {
  if (!dateString) return "Not specified";

  const [year, month, day] = dateString.split("-").map(Number);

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
  } = tripDetails;

  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);

  const nights = Math.max(
    0,
    Math.round((end - start) / (1000 * 60 * 60 * 24))
  );

  const details = [
    {
      label: "Travelers",
      value: `${travelers} ${Number(travelers) === 1 ? "Traveler" : "Travelers"}`,
      icon: Users,
    },
    {
      label: "Total Budget",
      value: budget || "Not specified",
      icon: Wallet,
    },
    {
      label: "Duration",
      value: `${nights} ${nights === 1 ? "Night" : "Nights"}`,
      icon: Moon,
    },
  ];

  return (
    <section className="mb-8 overflow-hidden rounded-2xl border border-green-100 bg-white shadow-sm">

      {/* Header */}
      <div className="border-b border-green-100 bg-green-50/70 px-5 py-5 sm:px-7">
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
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center">

          <div className="flex-1">
            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-400">
              From
            </p>

            <div className="flex items-center gap-2">
              <Plane size={18} className="text-green-600" />

              <h4 className="text-lg font-semibold text-slate-800">
                {departureCity}
              </h4>
            </div>
          </div>

          <div className="hidden flex-1 items-center sm:flex">
            <div className="h-px w-full border-t border-dashed border-green-300" />
            <Plane size={18} className="mx-2 shrink-0 text-green-600" />
            <div className="h-px w-full border-t border-dashed border-green-300" />
          </div>

          <div className="flex-1">
            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-400">
              Destination
            </p>

            <div className="flex items-center gap-2">
              <MapPin size={18} className="text-green-600" />

              <h4 className="text-lg font-semibold text-slate-800">
                {destination}
              </h4>
            </div>
          </div>

        </div>

        {/* Dates */}
        <div className="mb-6 flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 p-4">

          <CalendarDays size={20} className="text-green-600" />

          <div>
            <p className="text-xs text-slate-400">
              Travel Dates
            </p>

            <p className="text-sm font-semibold text-slate-800">
              {formatDate(startDate)} – {formatDate(endDate)}
            </p>
          </div>

        </div>

        {/* Additional Details */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

          {details.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-xl border border-slate-100 bg-white p-4"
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

      </div>
    </section>
  );
}

export default TripOverview;

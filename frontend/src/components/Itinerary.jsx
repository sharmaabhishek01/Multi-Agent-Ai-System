
import { CalendarDays, MapPin, Sparkles } from "lucide-react";

function Itinerary({ itinerary }) {
  if (!itinerary) return null;

  return (
    <section className="mt-8">
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-400">
          <CalendarDays size={22} />
        </div>

        <div>
          <h2 className="text-xl font-bold text-white">
            Your Travel Itinerary
          </h2>
          <p className="text-sm text-slate-400">
            Your AI-generated day-by-day travel schedule
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-slate-900 p-5 md:p-7">
        <div className="mb-5 flex items-center gap-2 text-emerald-400">
          <Sparkles size={18} />
          <span className="text-sm font-medium">
            Personalized Travel Schedule
          </span>
        </div>

        <div className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-300">
          {itinerary}
        </div>
      </div>
    </section>
  );
}

export default Itinerary;

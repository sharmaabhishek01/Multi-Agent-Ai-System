
import { useMemo } from "react";
import {
  CalendarDays,
  MapPin,
  Clock,
  Sparkles,
} from "lucide-react";

function Itinerary({ itinerary }) {
  if (!itinerary) return null;

  // Convert the itinerary text into readable sections.
  const sections = useMemo(() => {
    const lines = itinerary.split("\n");
    const result = [];
    let currentSection = {
      title: "Travel Overview",
      content: [],
    };

    lines.forEach((line) => {
      const trimmed = line.trim();

      if (!trimmed) return;

      // Detect headings such as Day 1, Day 2, etc.
      const isDayHeading =
        /^(#{1,6}\s*)?(day\s+\d+|day\s+\d+\s*[-:|])/i.test(trimmed);

      if (isDayHeading) {
        if (currentSection.content.length > 0) {
          result.push(currentSection);
        }

        currentSection = {
          title: trimmed.replace(/^#{1,6}\s*/, "").replace(/\*\*/g, ""),
          content: [],
        };
      } else {
        currentSection.content.push(trimmed);
      }
    });

    if (currentSection.content.length > 0) {
      result.push(currentSection);
    }

    return result;
  }, [itinerary]);

  return (
    <section className="mt-10">
      <div className="mb-6 flex items-center gap-3">
        <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-400">
          <CalendarDays size={23} />
        </div>

        <div>
          <h2 className="text-2xl font-bold text-white">
            Your Travel Itinerary
          </h2>
          <p className="text-sm text-slate-400">
            Explore your personalized day-by-day travel schedule.
          </p>
        </div>
      </div>

      <div className="space-y-5">
        {sections.map((section, index) => (
          <div
            key={index}
            className="relative overflow-hidden rounded-2xl border border-white/10 bg-slate-900 p-5 md:p-6"
          >
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                {index === 0 ? (
                  <Sparkles size={20} />
                ) : (
                  <CalendarDays size={20} />
                )}
              </div>

              <h3 className="text-lg font-semibold text-white">
                {section.title}
              </h3>
            </div>

            <div className="space-y-3 pl-2">
              {section.content.map((line, lineIndex) => (
                <div
                  key={lineIndex}
                  className="flex items-start gap-3 text-sm leading-7 text-slate-300"
                >
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-emerald-400" />

                  <p className="break-words">{line}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 flex items-start gap-3 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4 text-sm text-blue-300">
        <MapPin size={18} className="mt-0.5 shrink-0" />
        <p>
          This itinerary is AI-generated. Verify travel timings,
          attractions, transportation and booking requirements
          before your journey.
        </p>
      </div>
    </section>
  );
}

export default Itinerary;

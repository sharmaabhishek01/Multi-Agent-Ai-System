
import { useMemo } from "react";
import {
  CalendarDays,
  MapPin,
  Sparkles,
} from "lucide-react";

function Itinerary({ itinerary }) {
  if (!itinerary || typeof itinerary !== "string") return null;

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

  if (sections.length === 0) return null;

  return (
    <section className="mt-10">
      <div className="mb-6 flex items-center gap-3">
        <div className="rounded-xl bg-green-50 p-3 text-green-700">
          <CalendarDays size={23} />
        </div>

        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            Your Travel Itinerary
          </h2>
          <p className="text-sm text-slate-500">
            Explore your personalized day-by-day travel schedule.
          </p>
        </div>
      </div>

      <div className="space-y-5">
        {sections.map((section, index) => (
          <div
            key={index}
            className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md md:p-6"
          >
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700">
                {index === 0 ? (
                  <Sparkles size={20} />
                ) : (
                  <CalendarDays size={20} />
                )}
              </div>

              <h3 className="text-lg font-semibold text-slate-800">
                {section.title}
              </h3>
            </div>

            <div className="space-y-3 pl-2">
              {section.content.map((line, lineIndex) => (
                <div
                  key={lineIndex}
                  className="flex items-start gap-3 text-sm leading-7 text-slate-600"
                >
                  <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-green-500" />

                  <p className="break-words">{line}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm leading-6 text-blue-800">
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

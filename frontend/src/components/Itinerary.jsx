
import { useMemo } from "react";
import {
  CalendarDays,
  MapPin,
  Sparkles,
  Clock,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

function formatLine(line) {
  const cleaned = line
    .replace(/^[-*]\s+/, "")
    .replace(/^\d+[.)]\s+/, "")
    .trim();

  const parts = cleaned.split(/(\*\*.*?\*\*)/g);

  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={index} className="font-semibold text-slate-800">
          {part.slice(2, -2)}
        </strong>
      );
    }

    return part;
  });
}

function Itinerary({ itinerary, loading = false }) {
  const sections = useMemo(() => {
    if (!itinerary || typeof itinerary !== "string") return [];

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
          title: trimmed
            .replace(/^#{1,6}\s*/, "")
            .replace(/\*\*/g, ""),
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

  // Loading State
  if (loading) {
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
              Creating your day-by-day travel schedule...
            </p>
          </div>
        </div>

        <div className="space-y-5">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6"
            >
              <div className="mb-5 h-6 w-40 rounded bg-slate-200" />
              <div className="space-y-3">
                <div className="h-4 w-full rounded bg-slate-100" />
                <div className="h-4 w-5/6 rounded bg-slate-100" />
                <div className="h-4 w-4/6 rounded bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (!itinerary || typeof itinerary !== "string" || !itinerary.trim()) {
    return null;
  }

  if (/^(error|failed|unable to generate)/i.test(itinerary.trim())) {
    return (
      <section className="mt-10 rounded-xl border border-red-200 bg-red-50 p-5">
        <div className="flex items-center gap-3">
          <AlertCircle className="h-5 w-5 text-red-600" />
          <p className="text-sm text-red-700">{itinerary}</p>
        </div>
      </section>
    );
  }

  if (sections.length === 0) return null;

  return (
    <section className="mt-10">
      {/* Header */}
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

      {/* Timeline */}
      <div className="space-y-5">
        {sections.map((section, index) => (
          <div
            key={index}
            className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md md:p-6"
          >
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700">
                {index === 0 ? (
                  <Sparkles size={20} />
                ) : (
                  <CalendarDays size={20} />
                )}
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-green-700">
                  {index === 0 ? "Overview" : `Travel Schedule ${index}`}
                </p>

                <h3 className="text-lg font-semibold text-slate-800">
                  {section.title}
                </h3>
              </div>
            </div>

            <div className="space-y-4 pl-2">
              {section.content.map((line, lineIndex) => {
                const hasTime =
                  /\b(\d{1,2}(:\d{2})?\s*(AM|PM)|morning|afternoon|evening|night)\b/i.test(
                    line
                  );

                return (
                  <div
                    key={lineIndex}
                    className="flex items-start gap-3"
                  >
                    <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-500">
                      {hasTime ? (
                        <Clock size={15} />
                      ) : (
                        <MapPin size={15} />
                      )}
                    </div>

                    <p className="break-words text-sm leading-7 text-slate-600">
                      {formatLine(line)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Disclaimer */}
      <div className="mt-5 flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm leading-6 text-blue-800">
        <MapPin size={18} className="mt-0.5 shrink-0" />

        <p>
          This itinerary is AI-generated. Verify travel timings,
          attractions, transportation, and booking requirements
          before your journey.
        </p>
      </div>
    </section>
  );
}

export default Itinerary;

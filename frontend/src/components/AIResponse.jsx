import { Sparkles, AlertCircle, Lightbulb } from "lucide-react";

import SectionHeader from "./SectionHeader";
import MarkdownContent from "./MarkdownContent";

function AIResponse({ answer }) {
  if (!answer || typeof answer !== "string" || !answer.trim()) {
    return null;
  }

  const hasError =
    /^(error|failed|unable to generate|something went wrong)/i.test(
      answer.trim()
    );

  if (hasError) {
    return (
      <section className="rounded-2xl border border-red-200 bg-red-50 p-5">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />

          <div className="min-w-0">
            <h3 className="font-semibold text-red-800">
              AI Insights Unavailable
            </h3>

            <p className="mt-1 break-words text-sm leading-6 text-red-700">
              {answer}
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section>
      <SectionHeader
        icon={Sparkles}
        title="AI Travel Insights"
        subtitle="Your personalized travel recommendations"
        badge="AI Generated"
      />

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50 px-5 py-3">
          <Lightbulb className="h-4 w-4 text-green-700" />

          <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
            Recommendations
          </span>
        </div>

        <div className="p-5 md:p-7">
          <MarkdownContent>{answer}</MarkdownContent>
        </div>
      </div>

      <p className="mt-3 text-xs leading-5 text-slate-500">
        AI-generated recommendations may contain inaccuracies. Verify
        important travel information before making bookings.
      </p>
    </section>
  );
}

export default AIResponse;

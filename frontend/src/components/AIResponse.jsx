
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Sparkles,
  LoaderCircle,
  AlertCircle,
  Lightbulb,
} from "lucide-react";

function AIResponse({ answer, loading = false }) {
  // Loading State
  if (loading) {
    return (
      <section className="mt-8">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-green-50 p-3">
            <Sparkles className="h-6 w-6 text-green-700" />
          </div>

          <div>
            <h2 className="text-xl font-semibold text-slate-800">
              AI Travel Insights
            </h2>
            <p className="text-sm text-slate-500">
              Generating personalized travel recommendations...
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3 text-green-700">
            <LoaderCircle className="h-5 w-5 animate-spin" />
            <span className="text-sm font-medium">
              AI is preparing your travel insights...
            </span>
          </div>

          <div className="animate-pulse space-y-4">
            <div className="h-5 w-2/3 rounded bg-slate-200" />
            <div className="h-4 w-full rounded bg-slate-100" />
            <div className="h-4 w-5/6 rounded bg-slate-100" />
            <div className="h-4 w-full rounded bg-slate-100" />
            <div className="mt-6 h-5 w-1/2 rounded bg-slate-200" />
            <div className="h-4 w-4/5 rounded bg-slate-100" />
            <div className="h-4 w-3/4 rounded bg-slate-100" />
          </div>
        </div>
      </section>
    );
  }

  if (!answer || typeof answer !== "string" || !answer.trim()) {
    return null;
  }

  const hasError =
    /^(error|failed|unable to generate|something went wrong)/i.test(
      answer.trim()
    );

  if (hasError) {
    return (
      <section className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-5">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          <div>
            <h3 className="font-semibold text-red-800">
              AI Insights Unavailable
            </h3>
            <p className="mt-1 text-sm leading-6 text-red-700">
              {answer}
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mt-8">
      {/* Header */}
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-xl bg-green-50 p-3">
          <Sparkles className="h-6 w-6 text-green-700" />
        </div>

        <div>
          <h2 className="text-xl font-semibold text-slate-800">
            AI Travel Insights
          </h2>
          <p className="text-sm text-slate-500">
            Your personalized travel recommendations
          </p>
        </div>
      </div>

      {/* AI Response */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50 px-5 py-3">
          <Lightbulb className="h-4 w-4 text-green-700" />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
            AI Generated Recommendations
          </span>
        </div>

        <div className="p-5 md:p-6">
          <div
            className="
              prose prose-slate max-w-none
              prose-headings:mb-3
              prose-headings:mt-6
              prose-headings:font-semibold
              prose-headings:text-slate-800
              prose-p:my-3
              prose-p:leading-7
              prose-p:text-slate-600
              prose-li:my-1
              prose-li:text-slate-600
              prose-strong:text-slate-800
              prose-a:text-green-700
              prose-a:no-underline
              hover:prose-a:underline
              prose-blockquote:border-green-500
              prose-blockquote:text-slate-600
              prose-code:rounded
              prose-code:bg-slate-100
              prose-code:px-1
              prose-code:py-0.5
              prose-code:text-green-800
              prose-pre:overflow-x-auto
              prose-pre:rounded-xl
              prose-pre:bg-slate-900
              prose-pre:text-slate-100
              prose-table:text-slate-600
              prose-th:text-slate-800
              prose-td:border-slate-200
              prose-th:border-slate-200
              prose-hr:border-slate-200
            "
          >
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                a: ({ ...props }) => (
                  <a
                    {...props}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                ),
              }}
            >
              {answer}
            </ReactMarkdown>
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <p className="mt-3 text-xs leading-5 text-slate-500">
        AI-generated recommendations may contain inaccuracies. Verify
        important travel information before making bookings.
      </p>
    </section>
  );
}

export default AIResponse;

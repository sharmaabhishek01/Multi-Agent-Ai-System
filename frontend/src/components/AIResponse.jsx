
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Sparkles } from "lucide-react";

function AIResponse({ answer }) {
  if (!answer || typeof answer !== "string") return null;

  return (
    <section className="mt-8">
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-xl bg-violet-500/10 p-3">
          <Sparkles className="h-6 w-6 text-violet-400" />
        </div>

        <div>
          <h2 className="text-xl font-semibold text-white">
            AI Travel Insights
          </h2>
          <p className="text-sm text-slate-400">
            Your personalized travel recommendations
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <div className="prose prose-invert max-w-none
          prose-headings:font-semibold
          prose-headings:text-white
          prose-p:text-slate-300
          prose-li:text-slate-300
          prose-strong:text-white
          prose-a:text-violet-400
          prose-a:no-underline
          hover:prose-a:underline
          prose-table:text-slate-300
          prose-th:text-white
          prose-td:border-slate-700
          prose-th:border-slate-700
          prose-hr:border-slate-700
        ">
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
    </section>
  );
}

export default AIResponse;

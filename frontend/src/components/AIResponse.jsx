
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Sparkles } from "lucide-react";

function AIResponse({ answer }) {
  if (!answer || typeof answer !== "string") return null;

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
            Your personalized travel recommendations
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <div
          className="
            prose prose-slate max-w-none
            prose-headings:font-semibold
            prose-headings:text-slate-800
            prose-p:leading-7
            prose-p:text-slate-600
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
    </section>
  );
}

export default AIResponse;

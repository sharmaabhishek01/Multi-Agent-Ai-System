import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/*
  Explicit Tailwind styling for every Markdown element.
  (The `prose` classes need the typography plugin, which is not installed,
  so Markdown used to render unstyled.)
*/

/* eslint-disable no-unused-vars */
const tag = (Tag, className) =>
  function MarkdownElement({ node, ...props }) {
    return <Tag className={className} {...props} />;
  };

const components = {
  h1: tag("h2", "mb-3 mt-6 text-xl font-bold text-slate-900 first:mt-0"),
  h2: tag("h2", "mb-3 mt-6 text-lg font-bold text-slate-900 first:mt-0"),
  h3: tag(
    "h3",
    "mb-2 mt-5 text-base font-semibold text-slate-900 first:mt-0"
  ),
  h4: tag(
    "h4",
    "mb-2 mt-4 text-sm font-semibold uppercase tracking-wide text-slate-700 first:mt-0"
  ),
  p: tag(
    "p",
    "my-3 text-sm leading-7 text-slate-600 first:mt-0 last:mb-0 sm:text-[15px]"
  ),
  ul: tag(
    "ul",
    "my-3 list-disc space-y-1.5 pl-5 text-sm leading-7 text-slate-600 marker:text-green-600 sm:text-[15px]"
  ),
  ol: tag(
    "ol",
    "my-3 list-decimal space-y-1.5 pl-5 text-sm leading-7 text-slate-600 marker:font-semibold marker:text-green-700 sm:text-[15px]"
  ),
  li: tag("li", "pl-1"),
  strong: tag("strong", "font-semibold text-slate-900"),
  em: tag("em", "italic"),
  hr: tag("hr", "my-6 border-slate-200"),
  blockquote: tag(
    "blockquote",
    "my-4 rounded-r-xl border-l-4 border-green-500 bg-green-50/60 px-4 py-3 text-slate-700 [&>p]:my-0"
  ),
  code: tag(
    "code",
    "rounded bg-slate-100 px-1.5 py-0.5 text-[0.85em] text-green-800"
  ),
  pre: tag(
    "pre",
    "my-4 overflow-x-auto rounded-xl bg-slate-900 p-4 text-sm text-slate-100 [&>code]:bg-transparent [&>code]:p-0 [&>code]:text-inherit"
  ),
  table: function MarkdownTable({ node, ...props }) {
    return (
      <div className="my-4 overflow-x-auto rounded-xl border border-slate-200">
        <table
          className="min-w-full divide-y divide-slate-200 text-sm"
          {...props}
        />
      </div>
    );
  },
  thead: tag("thead", "bg-slate-50"),
  tbody: tag("tbody", "divide-y divide-slate-100 bg-white"),
  th: tag(
    "th",
    "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500"
  ),
  td: tag("td", "px-4 py-3 align-top text-slate-600 [&>p]:my-0"),
  a: function MarkdownLink({ node, ...props }) {
    return (
      <a
        className="font-medium text-green-700 underline-offset-2 hover:underline"
        target="_blank"
        rel="noopener noreferrer"
        {...props}
      />
    );
  },
};
/* eslint-enable no-unused-vars */

function MarkdownContent({ children }) {
  if (!children || typeof children !== "string") return null;

  return (
    <div className="min-w-0 break-words">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  );
}

export default MarkdownContent;

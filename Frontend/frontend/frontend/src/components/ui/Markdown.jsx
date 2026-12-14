import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

// Raw HTML in the model's output is NOT rendered (react-markdown's default),
// so this is safe for LLM text. Links open in a new tab; tables scroll sideways
// inside their own box instead of breaking the page width.
// Headings are demoted one-to-two levels so the model's "# Title" can never
// create a second <h1> (the page title) or outrank the section <h2>s.
// The original level is kept as a class so the visual hierarchy is preserved.
const heading = (Tag, level) =>
  function Heading({ node: _node, ...props }) {
    return <Tag {...props} className={`md-h${level}`} />;
  };

const components = {
  h1: heading("h3", 1),
  h2: heading("h3", 2),
  h3: heading("h4", 3),
  h4: heading("h5", 4),
  h5: heading("h6", 5),
  h6: heading("h6", 6),
  a: ({ node: _node, ...props }) => <a {...props} target="_blank" rel="noopener noreferrer" />,
  table: ({ node: _node, ...props }) => (
    <div className="table-wrap">
      <table {...props} />
    </div>
  ),
};

export default function Markdown({ children }) {
  const text =
    typeof children === "string" ? children : children ? JSON.stringify(children, null, 2) : "";
  return (
    <div className="prose-plan">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {text}
      </ReactMarkdown>
    </div>
  );
}

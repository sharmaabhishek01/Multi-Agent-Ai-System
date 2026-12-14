import { useApiStatus } from "@/hooks/useApiStatus";

const COPY = {
  checking: { label: "Checking server", dot: "bg-ink-3", title: "Checking the planner server…" },
  online: { label: "Planner online", dot: "bg-ok", title: "The planner server is reachable." },
  offline: {
    label: "Planner offline",
    dot: "bg-bad",
    title: 'Can\'t reach the server. Start it with "uvicorn api:app --reload --port 8000".',
  },
};

export default function ApiStatus() {
  const status = useApiStatus();
  const { label, dot, title } = COPY[status];

  return (
    <span
      role="status"
      title={title}
      className="inline-flex h-9 items-center gap-2 rounded-full border border-line bg-surface px-3 text-sm text-ink-2"
    >
      <span className={`h-2 w-2 rounded-full ${dot}`} aria-hidden="true" />
      <span className="hidden sm:inline">{label}</span>
      <span className="sr-only sm:hidden">{label}</span>
    </span>
  );
}

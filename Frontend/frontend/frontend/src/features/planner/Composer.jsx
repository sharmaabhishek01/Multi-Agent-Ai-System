import { useId, useState } from "react";
import { ChevronDown, Send } from "lucide-react";
import Button from "@/components/ui/Button";
import TripDetails from "./TripDetails";
import { EXAMPLE_PROMPTS } from "@/config/agents";
import { buildQuery, countDetails } from "@/lib/buildQuery";

export default function Composer({ draft, onDraftChange, onSubmit, disabled }) {
  const [open, setOpen] = useState(false);
  const textId = useId();
  const detailsId = useId();

  const detailCount = countDetails(draft.details);
  const query = buildQuery(draft.text, draft.details);
  const canSubmit = query.trim().length > 0 && !disabled;

  const submit = (e) => {
    e?.preventDefault();
    if (canSubmit) onSubmit(query);
  };

  return (
    <form
      onSubmit={submit}
      className="rounded-3xl border border-line bg-surface p-5 shadow-float sm:p-6"
    >
      <label htmlFor={textId} className="block font-display text-lg font-bold text-ink">
        Where do you want to go?
      </label>

      <textarea
        id={textId}
        rows={4}
        value={draft.text}
        disabled={disabled}
        onChange={(e) => onDraftChange({ ...draft, text: e.target.value })}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key === "Enter") submit(e);
        }}
        placeholder="Describe the trip in your own words: where, when, who is coming, and what you enjoy."
        className="mt-3 w-full resize-y rounded-xl border border-line bg-bg px-4 py-3 text-base leading-relaxed text-ink placeholder:text-ink-3 focus:border-brand focus:ring-2 focus:ring-brand/30 focus:outline-none"
      />

      <div className="mt-3 flex flex-wrap gap-2" aria-label="Example trips">
        {EXAMPLE_PROMPTS.map((example) => (
          <button
            key={example}
            type="button"
            disabled={disabled}
            onClick={() => onDraftChange({ ...draft, text: example })}
            className="max-w-full rounded-full border border-line px-3 py-1.5 text-left text-sm text-ink-2 transition-colors hover:border-brand hover:text-brand"
          >
            {example}
          </button>
        ))}
      </div>

      <button
        type="button"
        aria-expanded={open}
        aria-controls={detailsId}
        onClick={() => setOpen((v) => !v)}
        className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-strong"
      >
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={`transition-transform ${open ? "rotate-180" : ""}`}
        />
        {open ? "Hide trip details" : "Add trip details"}
        {detailCount > 0 && (
          <span className="rounded-full bg-brand-soft px-2 py-0.5 text-xs font-bold text-brand">
            {detailCount} added
          </span>
        )}
      </button>

      {open && (
        <TripDetails
          id={detailsId}
          details={draft.details}
          onChange={(details) => onDraftChange({ ...draft, details })}
          disabled={disabled}
        />
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-3">
          Press <kbd className="rounded border border-line bg-surface-2 px-1.5 py-0.5 text-xs">Ctrl</kbd>{" "}
          + <kbd className="rounded border border-line bg-surface-2 px-1.5 py-0.5 text-xs">Enter</kbd> to plan
        </p>
        <Button type="submit" size="lg" disabled={!canSubmit}>
          <Send size={18} aria-hidden="true" />
          Plan my trip
        </Button>
      </div>
    </form>
  );
}

import { X } from "lucide-react";
import Button from "@/components/ui/Button";
import { AGENTS } from "@/config/agents";
import { estimateStage } from "@/lib/stage";
import { formatElapsed } from "@/lib/format";

export default function RunningPanel({ query, seconds, onCancel }) {
  const stage = estimateStage(seconds);
  const agent = AGENTS[stage];
  const [headline, ...more] = query.trim().split("\n");
  const rest = more.join("\n").trim();

  return (
    <div className="rounded-3xl border border-line bg-surface p-5 shadow-float sm:p-6">
      <p className="text-sm font-semibold text-ink-3">Planning this trip</p>
      <p className="mt-2 font-display text-lg leading-snug font-semibold text-ink">{headline}</p>
      {rest && <p className="mt-1 line-clamp-3 text-sm whitespace-pre-line text-ink-2">{rest}</p>}

      <div
        className="relative mt-6 h-1.5 overflow-hidden rounded-full bg-surface-2 sweep-bar"
        aria-hidden="true"
      />

      <p role="status" aria-live="polite" className="mt-4 font-semibold text-ink">
        {agent.working}…
      </p>
      <p className="mt-1 text-sm text-ink-2">
        Elapsed {formatElapsed(seconds)}. Plans usually take about a minute. The stops on the line
        show an estimate; the planner reports back once all four agents finish.
      </p>

      <div className="mt-5">
        <Button variant="secondary" size="sm" onClick={onCancel}>
          <X size={16} aria-hidden="true" />
          Cancel
        </Button>
      </div>
    </div>
  );
}

import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import Button from "@/components/ui/Button";
import RouteLine from "@/components/RouteLine";
import Composer from "@/features/planner/Composer";
import RunningPanel from "@/features/planner/RunningPanel";
import { estimateStage } from "@/lib/stage";
import RecentTrips from "@/features/planner/RecentTrips";
import { AGENTS } from "@/config/agents";
import { EMPTY_DETAILS, buildQuery } from "@/lib/buildQuery";
import { usePlanner } from "@/hooks/usePlanner";
import { useElapsed } from "@/hooks/useElapsed";

const ITEMS = AGENTS.map((a) => ({ ...a, description: a.summary }));

export default function HomePage() {
  // The draft lives here so it survives an error or a cancel.
  const [draft, setDraft] = useState({ text: "", details: EMPTY_DETAILS });
  const { status, error, activeQuery, run, cancel } = usePlanner();

  const running = status === "running";
  const seconds = useElapsed(running);
  const stage = running ? estimateStage(seconds) : -1;

  const getState = (_item, i) => {
    if (!running) return "pending";
    if (i < stage) return "done";
    return i === stage ? "active" : "pending";
  };

  return (
    <div className="mx-auto max-w-6xl px-5 pt-10 pb-20 sm:px-8 lg:pt-16">
      <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-20">
        <div>
          <h1 className="max-w-xl font-display text-4xl leading-[1.05] font-extrabold tracking-tight text-ink sm:text-5xl lg:text-6xl">
            Tell us the trip. Four agents plan it.
          </h1>
          <p className="mt-5 max-w-lg text-lg text-ink-2">
            Flights, hotels and a day-by-day itinerary, put together in one go and written up as a
            single plan.
          </p>

          <div className="mt-9">
            {running ? (
              <RunningPanel query={activeQuery} seconds={seconds} onCancel={cancel} />
            ) : (
              <Composer
                draft={draft}
                onDraftChange={setDraft}
                onSubmit={run}
                disabled={running}
              />
            )}

            {status === "error" && (
              <div
                role="alert"
                className="mt-5 flex gap-3 rounded-2xl border border-bad/40 bg-bad-soft p-5 text-bad"
              >
                <AlertTriangle size={22} className="mt-0.5 shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="font-semibold">We couldn't plan this trip</p>
                  <p className="mt-1 text-sm break-words">{error}</p>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="mt-4"
                    onClick={() => run(buildQuery(draft.text, draft.details))}
                  >
                    Try again
                  </Button>
                </div>
              </div>
            )}
          </div>

          {!running && <RecentTrips />}
        </div>

        <aside aria-labelledby="team-heading" className="lg:pt-3">
          <h2 id="team-heading" className="font-display text-xl font-bold text-ink">
            {running ? "Your agents are working" : "Your travel team"}
          </h2>
          <p className="mt-1 mb-8 text-ink-2">
            {running
              ? "Each agent hands its findings to the next."
              : "They work in this order, and each builds on the last."}
          </p>
          <RouteLine
            label="Agents, in the order they run"
            items={ITEMS}
            getState={getState}
            animateIn={!running}
          />
        </aside>
      </div>
    </div>
  );
}

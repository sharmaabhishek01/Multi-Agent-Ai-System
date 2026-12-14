import { AGENTS } from "@/config/agents";

/** Index of the agent we *estimate* is running after `seconds` (progress is not reported by the backend). */
export function estimateStage(seconds) {
  let idx = 0;
  AGENTS.forEach((a, i) => {
    if (seconds >= a.startsAt) idx = i;
  });
  return idx;
}

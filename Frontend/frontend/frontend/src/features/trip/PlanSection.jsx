import { Flag } from "lucide-react";
import Markdown from "@/components/ui/Markdown";
import SectionShell, { NoData } from "./SectionShell";

export default function PlanSection({ result }) {
  const text = result.answer || result.itinerary;

  return (
    <SectionShell
      id="plan"
      icon={Flag}
      title="Your plan"
      subtitle="The final answer, combining flights, hotels and the itinerary."
    >
      {text ? (
        <article className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
          <Markdown>{text}</Markdown>
        </article>
      ) : (
        <NoData>The planner didn't return a final answer for this trip.</NoData>
      )}
    </SectionShell>
  );
}

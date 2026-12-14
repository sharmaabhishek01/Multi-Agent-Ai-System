import { CalendarRange } from "lucide-react";
import Markdown from "@/components/ui/Markdown";
import SectionShell, { NoData } from "./SectionShell";

export default function ItinerarySection({ text }) {
  return (
    <SectionShell
      id="itinerary"
      icon={CalendarRange}
      title="Itinerary"
      subtitle="The itinerary agent's draft, built from the flights and hotels above."
    >
      {text ? (
        <article className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
          <Markdown>{text}</Markdown>
        </article>
      ) : (
        <NoData>No itinerary was returned for this trip.</NoData>
      )}
    </SectionShell>
  );
}

import { Plane } from "lucide-react";
import Markdown from "@/components/ui/Markdown";
import { parseFlights } from "@/lib/parsers";
import SectionShell, { NoData } from "./SectionShell";
import FlightTicket from "./FlightTicket";

export default function FlightsSection({ raw }) {
  const flights = parseFlights(raw);
  const hasText = typeof raw === "string" && raw.trim().length > 0;

  return (
    <SectionShell
      id="flights"
      icon={Plane}
      title="Flights"
      subtitle="Live flight data from AviationStack. This shows flight status, not fares, so check prices with an airline or booking site."
    >
      {flights.length > 0 ? (
        <ul className="grid gap-4">
          {flights.map((flight, i) => (
            <FlightTicket key={`${flight.airline}-${i}`} flight={flight} />
          ))}
        </ul>
      ) : hasText ? (
        <div className="rounded-2xl border border-line bg-surface p-6">
          <Markdown>{raw}</Markdown>
        </div>
      ) : (
        <NoData>
          No flight data came back. The flight service may be rate limited or the API key may be
          missing in the backend's .env file.
        </NoData>
      )}
    </SectionShell>
  );
}

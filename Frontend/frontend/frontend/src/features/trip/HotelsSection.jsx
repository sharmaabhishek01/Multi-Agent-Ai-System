import { BedDouble, ExternalLink } from "lucide-react";
import Markdown from "@/components/ui/Markdown";
import { domainOf } from "@/lib/format";
import { parseHotels } from "@/lib/parsers";
import SectionShell, { NoData } from "./SectionShell";

export default function HotelsSection({ raw }) {
  const hotels = parseHotels(raw);
  const hasText = typeof raw === "string" && raw.trim().length > 0;

  return (
    <SectionShell
      id="hotels"
      icon={BedDouble}
      title="Hotels"
      subtitle="Places to stay found by searching the web. Open a result to see rooms and prices."
    >
      {hotels.length > 0 ? (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
          {hotels.map((hotel, i) => {
            const domain = domainOf(hotel.url);
            return (
              <li key={`${hotel.title}-${i}`} className="p-5 sm:p-6">
                <div className="min-w-0 flex-1">
                  {hotel.url ? (
                    <a
                      href={hotel.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-start gap-1.5 font-semibold text-ink hover:text-brand"
                    >
                      <span className="break-words">{hotel.title}</span>
                      <ExternalLink size={15} className="mt-1.5 shrink-0 opacity-60 group-hover:opacity-100" aria-hidden="true" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  ) : (
                    <p className="font-semibold text-ink">{hotel.title}</p>
                  )}
                  {domain && <p className="text-sm text-ink-3">{domain}</p>}
                  {hotel.snippet && <p className="mt-2 max-w-prose text-ink-2">{hotel.snippet}</p>}
                </div>
              </li>
            );
          })}
        </ul>
      ) : hasText ? (
        <div className="rounded-2xl border border-line bg-surface p-6">
          <Markdown>{raw}</Markdown>
        </div>
      ) : (
        <NoData>
          No hotel results came back. The search service may be unavailable or the Tavily key may be
          missing in the backend's .env file.
        </NoData>
      )}
    </SectionShell>
  );
}

import { useMemo } from "react";
import { Hotel, ExternalLink, Info, AlertCircle, Search } from "lucide-react";

import SectionHeader from "./SectionHeader";
import MarkdownContent from "./MarkdownContent";

const KNOWN_PROVIDERS = [
  ["booking", "Booking.com"],
  ["makemytrip", "MakeMyTrip"],
  ["tripadvisor", "Tripadvisor"],
  ["agoda", "Agoda"],
  ["goibibo", "Goibibo"],
  ["airbnb", "Airbnb"],
  ["oyorooms", "OYO"],
  ["oyo", "OYO"],
  ["expedia", "Expedia"],
  ["trivago", "Trivago"],
  ["hotels.com", "Hotels.com"],
  ["yatra", "Yatra"],
  ["cleartrip", "Cleartrip"],
  ["ixigo", "ixigo"],
  ["kayak", "KAYAK"],
  ["google", "Google Travel"],
];

function getProviderName(hostname) {
  const host = hostname.toLowerCase();

  const known = KNOWN_PROVIDERS.find(([key]) => host.includes(key));

  if (known) return known[1];

  const parts = host.split(".");
  const base = parts.length > 1 ? parts[parts.length - 2] : parts[0];

  return base.charAt(0).toUpperCase() + base.slice(1);
}

function HotelResults({ hotelResult }) {
  const text = typeof hotelResult === "string" ? hotelResult : "";

  const links = useMemo(() => {
    const urls = text.match(/https?:\/\/[^\s)\]}>"']+/g) || [];

    return [...new Set(urls)].map((url) => {
      const cleanUrl = url.replace(/[.,;]+$/, "");

      let hostname = cleanUrl;

      try {
        hostname = new URL(cleanUrl).hostname.replace(/^www\./, "");
      } catch {
        // Keep the original URL if parsing fails.
      }

      return {
        url: cleanUrl,
        hostname,
        provider: getProviderName(hostname),
      };
    });
  }, [text]);

  if (!text.trim()) return null;

  const hasError = /error|failed|unable to|could not|unavailable/i.test(text);

  return (
    <section>
      <SectionHeader
        icon={Hotel}
        title="Hotel Research"
        subtitle="Useful hotel search resources for your stay"
        badge={links.length > 0 ? `${links.length} resources` : undefined}
      />

      {hasError && links.length === 0 ? (
        <div className="flex gap-3 rounded-2xl border border-red-200 bg-red-50 p-5">
          <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />

          <div className="min-w-0">
            <h3 className="font-semibold text-red-800">
              Hotel search unavailable
            </h3>

            <p className="mt-1 break-words text-sm leading-6 text-red-700">
              {text}
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="mb-5 flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />

            <p className="text-sm leading-6 text-amber-800">
              These are informational search links, not confirmed hotel
              reservations. Check the provider&apos;s website for current
              prices, availability and booking conditions.
            </p>
          </div>

          {links.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {links.map((item) => (
                <a
                  key={item.url}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-green-300 hover:shadow-md"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="shrink-0 rounded-xl bg-green-50 p-3 text-green-700">
                      <Search className="h-5 w-5" />
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-slate-900">
                        {item.provider}
                      </h3>

                      <p className="truncate text-sm text-slate-500">
                        {item.hostname}
                      </p>
                    </div>
                  </div>

                  <span className="flex shrink-0 items-center gap-1.5 text-sm font-medium text-slate-400 transition group-hover:text-green-700">
                    <span className="hidden sm:inline">Open</span>
                    <ExternalLink className="h-4 w-4" />
                  </span>
                </a>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <MarkdownContent>{text}</MarkdownContent>
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default HotelResults;

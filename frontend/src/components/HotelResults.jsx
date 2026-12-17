
import { useMemo } from "react";
import { Hotel, ExternalLink, Info, Search } from "lucide-react";

function HotelResults({ hotelResult }) {
  const links = useMemo(() => {
    if (!hotelResult || typeof hotelResult !== "string") return [];

    const urls = hotelResult.match(/https?:\/\/[^\s)\]}>"']+/g) || [];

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
      };
    });
  }, [hotelResult]);

  if (!hotelResult || !hotelResult.trim()) return null;

  return (
    <section className="mt-8">
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-xl bg-emerald-500/10 p-3">
          <Hotel className="h-6 w-6 text-emerald-400" />
        </div>

        <div>
          <h2 className="text-xl font-semibold text-white">
            Hotel Research
          </h2>
          <p className="text-sm text-slate-400">
            Useful hotel-related search resources
          </p>
        </div>
      </div>

      <div className="mb-5 flex gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
        <p className="text-sm leading-6 text-slate-300">
          These are informational search links, not confirmed hotel
          reservations. Check the provider's website for current prices,
          availability, and booking conditions.
        </p>
      </div>

      {links.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {links.map((item, index) => (
            <a
              key={item.url}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-5 transition hover:border-emerald-500/40 hover:bg-slate-900"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="rounded-lg bg-slate-800 p-3">
                  <Search className="h-5 w-5 text-emerald-400" />
                </div>

                <div className="min-w-0">
                  <h3 className="font-medium text-white">
                    Hotel Resource {index + 1}
                  </h3>
                  <p className="truncate text-sm text-slate-400">
                    {item.hostname}
                  </p>
                </div>
              </div>

              <ExternalLink className="ml-3 h-5 w-5 shrink-0 text-slate-500 transition group-hover:text-emerald-400" />
            </a>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5 text-sm text-slate-400">
          No clickable hotel links were found in the search results.
        </div>
      )}
    </section>
  );
}

export default HotelResults;

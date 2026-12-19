
import { useMemo } from "react";
import {
  Hotel,
  ExternalLink,
  Info,
  Search,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

function HotelResults({ hotelResult, loading = false }) {
  const links = useMemo(() => {
    if (!hotelResult || typeof hotelResult !== "string") return [];

    const urls = hotelResult.match(/https?:\/\/[^\s)\]}>"']+/g) || [];

    return [...new Set(urls)].map((url) => {
      const cleanUrl = url.replace(/[.,;]+$/, "");

      let hostname = cleanUrl;

      try {
        hostname = new URL(cleanUrl).hostname.replace(/^www\./, "");
      } catch {
        // Keep original URL if parsing fails.
      }

      return {
        url: cleanUrl,
        hostname,
      };
    });
  }, [hotelResult]);

  // Loading State
  if (loading) {
    return (
      <section className="mt-8">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-green-100 p-3">
            <Hotel className="h-6 w-6 text-green-700" />
          </div>

          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              Hotel Research
            </h2>
            <p className="text-sm text-slate-500">
              Searching for hotel resources...
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3 text-green-700">
            <LoaderCircle className="h-5 w-5 animate-spin" />
            <p className="text-sm font-medium">
              Finding useful hotel information...
            </p>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-20 animate-pulse rounded-xl bg-slate-100"
              />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!hotelResult || !hotelResult.trim()) {
    return null;
  }

  const hasError =
    /error|failed|unable to|could not|unavailable/i.test(hotelResult);

  return (
    <section className="mt-8">
      {/* Section Header */}
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-xl bg-green-100 p-3">
          <Hotel className="h-6 w-6 text-green-700" />
        </div>

        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            Hotel Research
          </h2>
          <p className="text-sm text-slate-500">
            Useful hotel-related search resources
          </p>
        </div>
      </div>

      {/* Error State */}
      {hasError && links.length === 0 ? (
        <div className="flex gap-3 rounded-xl border border-red-200 bg-red-50 p-5">
          <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />
          <div>
            <h3 className="font-medium text-red-800">
              Hotel search unavailable
            </h3>
            <p className="mt-1 text-sm leading-6 text-red-700">
              {hotelResult}
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* Information Notice */}
          <div className="mb-5 flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />

            <p className="text-sm leading-6 text-amber-800">
              These are informational search links, not confirmed hotel
              reservations. Check the provider's website for current prices,
              availability, and booking conditions.
            </p>
          </div>

          {/* Hotel Links */}
          {links.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {links.map((item, index) => (
                <a
                  key={item.url}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-green-300 hover:shadow-md"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="rounded-xl bg-green-50 p-3">
                      <Search className="h-5 w-5 text-green-700" />
                    </div>

                    <div className="min-w-0">
                      <h3 className="font-medium text-slate-800">
                        Hotel Resource {index + 1}
                      </h3>

                      <p className="truncate text-sm text-slate-500">
                        {item.hostname}
                      </p>
                    </div>
                  </div>

                  <ExternalLink className="ml-3 h-5 w-5 shrink-0 text-slate-400 transition group-hover:text-green-600" />
                </a>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500 shadow-sm">
              No clickable hotel links were found in the search results.
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default HotelResults;

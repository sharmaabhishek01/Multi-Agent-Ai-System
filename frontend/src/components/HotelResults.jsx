
import { Hotel, ExternalLink, Info } from "lucide-react";

function HotelResults({ hotelResult }) {
  if (!hotelResult) return null;

  // Extract URLs from the hotel search response.
  const urls = hotelResult.match(/https?:\/\/[^\s)]+/g) || [];

  // Extract article titles and descriptions.
  const sections = hotelResult
    .split(/\n\s*\n/)
    .map((item) => item.trim())
    .filter(Boolean);

  const hotels = urls.map((url, index) => {
    const section = sections.find((item) => item.includes(url)) || "";

    const title = section
      .replace(url, "")
      .replace(/^[\s#>*-]+/, "")
      .trim();

    return {
      id: index,
      title: title || `Hotel Search Result ${index + 1}`,
      url,
    };
  });

  return (
    <section className="mt-8">
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-xl bg-purple-500/10 p-3 text-purple-400">
          <Hotel size={22} />
        </div>

        <div>
          <h2 className="text-xl font-bold text-white">
            Hotel Search Results
          </h2>
          <p className="text-sm text-slate-400">
            {hotels.length} hotel-related links returned
          </p>
        </div>
      </div>

      {hotels.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {hotels.map((hotel) => (
            <div
              key={hotel.id}
              className="rounded-2xl border border-white/10 bg-slate-900 p-5 transition hover:border-purple-500/40"
            >
              <h3 className="mb-4 font-semibold text-white">
                {hotel.title}
              </h3>

              <a
                href={hotel.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-purple-400 hover:text-purple-300"
              >
                Visit Website
                <ExternalLink size={15} />
              </a>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-white/10 bg-slate-900 p-5 text-slate-400">
          No hotel links were returned.
        </div>
      )}

      <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-300">
        <Info size={18} className="mt-0.5 shrink-0" />
        These are hotel-related web links, not confirmed hotel
        reservations or live availability. Verify prices and dates
        directly with the provider.
      </div>
    </section>
  );
}

export default HotelResults;

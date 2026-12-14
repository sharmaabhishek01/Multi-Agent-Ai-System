/**
 * The backend tools return plain text, not JSON. These parsers turn that text
 * into structured data and fail soft: if a format ever changes, callers get an
 * empty list and fall back to showing the raw text.
 */

/**
 * tools/flight_tool.py emits blocks of:
 *   Airline: X / Departure: Y / Arrival: Z / Status: S
 * separated by blank lines.
 */
export function parseFlights(raw) {
  if (typeof raw !== "string" || !raw.trim()) return [];

  return raw
    .split(/\n\s*\n/)
    .map((block) => {
      const f = {};
      for (const line of block.split("\n")) {
        const m = line.match(/^\s*(Airline|Departure|Arrival|Status)\s*:\s*(.*)$/i);
        if (m) f[m[1].toLowerCase()] = m[2].trim();
      }
      if (!f.airline && !f.departure && !f.arrival) return null;
      return {
        airline: f.airline || "Unknown airline",
        departure: f.departure || "",
        arrival: f.arrival || "",
        status: (f.status || "unknown").toLowerCase(),
      };
    })
    .filter(Boolean);
}

/**
 * tools/tavily_tool.py emits entries of:
 *   1. **Title**
 *      https://url
 *      snippet text
 * Entries are separated by a blank line, but a snippet can contain its own
 * blank lines, so we only split where the next entry starts with "N. ".
 */
export function parseHotels(raw) {
  if (typeof raw !== "string" || !raw.trim()) return [];

  return raw
    .split(/\n\s*\n(?=\s*\d+\.\s)/)
    .map((block) => {
      const lines = block
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      if (!lines.length) return null;

      const title = lines[0]
        .replace(/^\d+\.\s*/, "")
        .replace(/^\*{1,2}|\*{1,2}$/g, "")
        .trim();
      const urlIndex = lines.findIndex((l) => /^https?:\/\//i.test(l));
      const url = urlIndex >= 0 ? lines[urlIndex] : "";
      const snippet = lines
        .filter((_, i) => i !== 0 && i !== urlIndex)
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();

      if (!title) return null;
      return { title, url, snippet };
    })
    .filter(Boolean);
}

/** Status values AviationStack can return, mapped to a label and tone. */
export function describeFlightStatus(status) {
  switch (status) {
    case "scheduled":
      return { label: "Scheduled", tone: "brand" };
    case "active":
      return { label: "In the air", tone: "ok" };
    case "landed":
      return { label: "Landed", tone: "ok" };
    case "cancelled":
      return { label: "Cancelled", tone: "bad" };
    case "incident":
      return { label: "Incident", tone: "bad" };
    case "diverted":
      return { label: "Diverted", tone: "warn" };
    default:
      return { label: "Status unknown", tone: "muted" };
  }
}

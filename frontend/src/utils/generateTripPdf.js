import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

/* ------------------------------------------------------------------
   Builds a professional PDF of the whole travel plan in the browser.
   Called from TravelResults.jsx (loaded on demand, so jsPDF is only
   downloaded when the user actually clicks "Download PDF").
------------------------------------------------------------------- */

const GREEN = [22, 163, 74];
const DARK = [15, 23, 42];
const MUTED = [100, 116, 139];
const SOFT = [241, 245, 249];
const LINE = [226, 232, 240];

const MARGIN = 14;
const TOP = 18;

/* ================= text helpers ================= */

/*
  jsPDF's built-in fonts only support Latin characters, so symbols such as
  the rupee sign, arrows and emoji must be converted or removed.
*/
function clean(value) {
  return String(value ?? "")
    .replace(/[\u202F\u2009\u00A0]/g, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/₹\s*/g, "Rs. ")
    .replace(/[→⇒➜➔]/g, "->")
    .replace(/[✓✔]/g, "-")
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, "$1")
    .replace(/\*\*|__/g, "")
    .replace(/`/g, "")
    .replace(
      /[^\x09\x0A\x20-\x7E\u00A1-\u00FF\u2013\u2014\u2018\u2019\u201C\u201D\u2022\u2026]/g,
      ""
    )
    .trim();
}

function formatDate(value) {
  if (!value) return "Not specified";

  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value));

  if (!match) return clean(value);

  return new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3])
  ).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(value) {
  if (!value || value === "Not available") return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return clean(value);

  return clean(
    date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
  );
}

function formatDuration(minutes) {
  const value = Number(minutes);

  if (!Number.isFinite(value) || value <= 0) return "N/A";

  return `${Math.floor(value / 60)}h ${Math.round(value % 60)}m`;
}

/* ================= page helpers ================= */

const contentWidth = (doc) => doc.internal.pageSize.getWidth() - MARGIN * 2;
const pageBottom = (doc) => doc.internal.pageSize.getHeight() - 18;

function ensureSpace(doc, y, needed) {
  if (y + needed > pageBottom(doc)) {
    doc.addPage();
    return TOP;
  }

  return y;
}

function writeText(
  doc,
  text,
  y,
  { size = 10, style = "normal", color = DARK, indent = 0, after = 1.5 } = {}
) {
  const content = clean(text);

  if (!content) return y;

  doc.setFont("helvetica", style);
  doc.setFontSize(size);
  doc.setTextColor(...color);

  const lineHeight = size * 0.5;
  const lines = doc.splitTextToSize(content, contentWidth(doc) - indent);

  let cursor = y;

  for (const line of lines) {
    if (cursor + lineHeight > pageBottom(doc)) {
      doc.addPage();
      cursor = TOP;

      doc.setFont("helvetica", style);
      doc.setFontSize(size);
      doc.setTextColor(...color);
    }

    doc.text(line, MARGIN + indent, cursor);
    cursor += lineHeight;
  }

  return cursor + after;
}

function sectionHeading(doc, title, y, subtitle) {
  let cursor = ensureSpace(doc, y, 28);

  doc.setFillColor(...GREEN);
  doc.roundedRect(MARGIN, cursor - 5, 2.2, 8, 1, 1, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(...DARK);
  doc.text(clean(title), MARGIN + 5, cursor + 1);

  cursor += 7;

  if (subtitle) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...MUTED);
    doc.text(clean(subtitle), MARGIN + 5, cursor);
    cursor += 5;
  }

  return cursor + 2;
}

function drawTable(doc, y, { head, body, columnStyles = {}, fontSize = 8.5 }) {
  autoTable(doc, {
    startY: y,
    head: head ? [head] : undefined,
    body,
    theme: "grid",
    margin: { left: MARGIN, right: MARGIN, top: TOP, bottom: 18 },
    styles: {
      font: "helvetica",
      fontSize,
      cellPadding: 2.5,
      textColor: DARK,
      lineColor: LINE,
      lineWidth: 0.2,
      valign: "top",
      overflow: "linebreak",
    },
    headStyles: {
      fillColor: GREEN,
      textColor: 255,
      fontStyle: "bold",
    },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles,
  });

  const finalY =
    doc.lastAutoTable?.finalY ?? doc.previousAutoTable?.finalY ?? y + 10;

  return finalY + 7;
}

/* ================= cover + summary ================= */

function drawCover(doc, trip) {
  const width = doc.internal.pageSize.getWidth();

  doc.setFillColor(...GREEN);
  doc.rect(0, 0, width, 42, "F");

  doc.setTextColor(255, 255, 255);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("TravelAI", MARGIN, 14);

  doc.setFontSize(23);
  doc.text("Travel Plan", MARGIN, 27);

  const route =
    trip.departureCity && trip.destination
      ? `${clean(trip.departureCity)} to ${clean(trip.destination)}`
      : clean(trip.destination || "Your trip");

  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.text(route, MARGIN, 36);

  doc.setFontSize(9);
  doc.text(
    `Generated on ${new Date().toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })}`,
    width - MARGIN,
    14,
    { align: "right" }
  );

  return 55;
}

function drawSummary(doc, trip, y) {
  let cursor = sectionHeading(doc, "Trip Summary", y);

  const start = trip.startDate ? new Date(`${trip.startDate}T00:00:00`) : null;
  const end = trip.endDate ? new Date(`${trip.endDate}T00:00:00`) : null;

  const validDates =
    start &&
    end &&
    !Number.isNaN(start.getTime()) &&
    !Number.isNaN(end.getTime()) &&
    end >= start;

  const days = validDates
    ? Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1
    : null;

  const label = (text) => ({
    content: text,
    styles: { fontStyle: "bold", textColor: MUTED, fillColor: SOFT },
  });

  const body = [
    [
      label("From"),
      clean(trip.departureCity) || "Not specified",
      label("To"),
      clean(trip.destination) || "Not specified",
    ],
    [
      label("Travel dates"),
      `${formatDate(trip.startDate)} - ${formatDate(trip.endDate)}`,
      label("Duration"),
      days ? `${days} days / ${Math.max(0, days - 1)} nights` : "Not specified",
    ],
    [
      label("Travelers"),
      trip.travelers ? String(trip.travelers) : "Not specified",
      label("Total budget"),
      clean(trip.budget) || "Not specified",
    ],
  ];

  if (trip.preferences) {
    body.push([
      label("Preferences"),
      { content: clean(trip.preferences), colSpan: 3 },
    ]);
  }

  cursor = drawTable(doc, cursor, {
    body,
    fontSize: 9.5,
    columnStyles: { 0: { cellWidth: 30 }, 2: { cellWidth: 30 } },
  });

  return cursor + 2;
}

/* ================= flights ================= */

function getFlightValue(text, label) {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = text.match(new RegExp(`^${escaped}:\\s*(.*)$`, "im"));

  return match && match[1].trim() ? match[1].trim() : "Not available";
}

function parseFlights(text) {
  return text
    .split(/(?=Flight\s+\d+\s*\n)/i)
    .filter((section) => /^Flight\s+\d+/i.test(section.trim()))
    .map((section) => ({
      airline: getFlightValue(section, "Airline"),
      number: getFlightValue(section, "Flight Number"),
      from: getFlightValue(section, "Departure Airport"),
      fromCode: getFlightValue(section, "Departure IATA"),
      to: getFlightValue(section, "Arrival Airport"),
      toCode: getFlightValue(section, "Arrival IATA"),
      departure: getFlightValue(section, "Departure Time"),
      arrival: getFlightValue(section, "Arrival Time"),
      status: getFlightValue(section, "Status"),
    }));
}

function drawFlights(doc, flightText, y) {
  if (typeof flightText !== "string" || !flightText.trim()) return y;

  const flights = parseFlights(flightText);

  if (flights.length === 0) {
    let cursor = sectionHeading(doc, "Flights", y);

    cursor = writeText(
      doc,
      flightText.length > 500 ? `${flightText.slice(0, 500)}...` : flightText,
      cursor,
      { size: 10, color: MUTED }
    );

    return cursor + 4;
  }

  const cursor = sectionHeading(
    doc,
    "Flights",
    y,
    `${flights.length} flight ${flights.length === 1 ? "record" : "records"}`
  );

  const next = drawTable(doc, cursor, {
    head: ["Airline", "From", "To", "Departure", "Arrival", "Status"],
    body: flights.map((f) => [
      `${clean(f.airline)}\n${clean(f.number)}`,
      `${clean(f.from)}\n(${clean(f.fromCode)})`,
      `${clean(f.to)}\n(${clean(f.toCode)})`,
      formatDateTime(f.departure),
      formatDateTime(f.arrival),
      clean(f.status),
    ]),
  });

  return writeText(
    doc,
    "These are real-time flight records, not confirmed booking options. Verify schedules, fares and availability before booking.",
    next - 3,
    { size: 8, color: MUTED, after: 6 }
  );
}

/* ================= trains ================= */

function drawTrains(doc, trainResult, y) {
  if (!trainResult || typeof trainResult !== "object") return y;

  const trains = Array.isArray(trainResult.trains) ? trainResult.trains : [];

  const route = [
    trainResult.requested_from_city || trainResult.from_station,
    trainResult.requested_to_city || trainResult.to_station,
  ]
    .filter(Boolean)
    .join(" to ");

  const subtitle = [
    route,
    trainResult.journey_date && formatDate(trainResult.journey_date),
  ]
    .filter(Boolean)
    .join("  |  ");

  let cursor = sectionHeading(doc, "Train Options", y, subtitle);

  if (!trainResult.success || trains.length === 0) {
    cursor = writeText(
      doc,
      trainResult.message || "No train information is available for this route.",
      cursor,
      { size: 10, color: MUTED }
    );

    return cursor + 4;
  }

  cursor = drawTable(doc, cursor, {
    head: ["Train", "Departure", "Arrival", "Duration", "Classes & availability"],
    body: trains.map((t) => {
      const availability =
        (t.availability_summary || [])
          .map(
            (a) =>
              `${a.class_code}: ${a.status || "N/A"}${
                a.fare != null
                  ? ` - Rs. ${Number(a.fare).toLocaleString("en-IN")}`
                  : ""
              }`
          )
          .join("\n") ||
        (t.classes || []).join(", ") ||
        "-";

      return [
        `${clean(t.extended_train_name || t.train_name)}\n#${clean(t.train_number)}${
          t.train_type ? ` (${clean(t.train_type)})` : ""
        }`,
        `${clean(t.departure_time) || "--:--"}\n${clean(t.from_station_name)} (${clean(t.from_station_code)})`,
        `${clean(t.arrival_time) || "--:--"}\n${clean(t.to_station_name)} (${clean(t.to_station_code)})`,
        formatDuration(t.duration_minutes),
        clean(availability),
      ];
    }),
    columnStyles: { 3: { cellWidth: 20 } },
    fontSize: 8,
  });

  return writeText(
    doc,
    "Train availability and fares can change. Verify the latest details before booking.",
    cursor - 3,
    { size: 8, color: MUTED, after: 6 }
  );
}

/* ================= hotels ================= */

const PROVIDERS = [
  ["booking", "Booking.com"],
  ["makemytrip", "MakeMyTrip"],
  ["tripadvisor", "Tripadvisor"],
  ["agoda", "Agoda"],
  ["goibibo", "Goibibo"],
  ["airbnb", "Airbnb"],
  ["oyo", "OYO"],
  ["expedia", "Expedia"],
  ["trivago", "Trivago"],
  ["yatra", "Yatra"],
  ["cleartrip", "Cleartrip"],
  ["ixigo", "ixigo"],
  ["kayak", "KAYAK"],
  ["google", "Google Travel"],
];

function providerName(host) {
  const lower = host.toLowerCase();
  const known = PROVIDERS.find(([key]) => lower.includes(key));

  if (known) return known[1];

  const parts = lower.split(".");
  const base = parts.length > 1 ? parts[parts.length - 2] : parts[0];

  return base.charAt(0).toUpperCase() + base.slice(1);
}

function drawHotels(doc, hotelText, y) {
  if (typeof hotelText !== "string" || !hotelText.trim()) return y;

  let cursor = sectionHeading(
    doc,
    "Hotel Research",
    y,
    "Search links only - not confirmed reservations"
  );

  const urls = [
    ...new Set(
      (hotelText.match(/https?:\/\/[^\s)\]}>"']+/g) || []).map((url) =>
        url.replace(/[.,;]+$/, "")
      )
    ),
  ];

  if (urls.length === 0) {
    return writeText(doc, hotelText, cursor, { size: 10 }) + 4;
  }

  urls.forEach((url, index) => {
    cursor = ensureSpace(doc, cursor, 8);

    let host = url;

    try {
      host = new URL(url).hostname.replace(/^www\./, "");
    } catch {
      // Keep the raw URL if it cannot be parsed.
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...GREEN);
    doc.textWithLink(
      `${index + 1}. ${clean(providerName(host))}  (${clean(host)})`,
      MARGIN,
      cursor,
      { url }
    );

    cursor += 7;
  });

  return cursor + 4;
}

/* ================= markdown (itinerary + AI insights) ================= */

const isTableLine = (line) => line.trim().startsWith("|");

function splitCells(line) {
  let text = line.trim();

  if (text.startsWith("|")) text = text.slice(1);
  if (text.endsWith("|")) text = text.slice(0, -1);

  return text.split("|").map((cell) => cell.trim());
}

const isSeparatorRow = (cells) =>
  cells.length > 0 &&
  cells.every((cell) => /^:?-+:?$/.test(cell.replace(/\s/g, "")));

function renderMarkdown(doc, markdown, startY) {
  if (typeof markdown !== "string" || !markdown.trim()) return startY;

  const lines = markdown.split("\n");

  let y = startY;
  let i = 0;

  while (i < lines.length) {
    const raw = lines[i];

    /* ---- tables ---- */
    if (isTableLine(raw)) {
      const tableLines = [];

      while (i < lines.length && isTableLine(lines[i])) {
        tableLines.push(lines[i]);
        i += 1;
      }

      const rows = tableLines.map(splitCells);

      if (rows.length > 2 && isSeparatorRow(rows[1])) {
        const head = rows[0].map(clean);
        const body = rows
          .slice(2)
          .map((row) => head.map((_, index) => clean(row[index] ?? "")));

        y = drawTable(doc, y, {
          head,
          body,
          columnStyles: { 0: { cellWidth: 26, fontStyle: "bold" } },
        });
      } else {
        for (const line of tableLines) {
          y = writeText(doc, line, y, { size: 10 });
        }
      }

      continue;
    }

    i += 1;

    const trimmed = raw.trim();

    if (!trimmed) {
      y += 1.5;
      continue;
    }

    /* ---- horizontal rule ---- */
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      y = ensureSpace(doc, y, 6);
      doc.setDrawColor(...LINE);
      doc.setLineWidth(0.3);
      doc.line(MARGIN, y, MARGIN + contentWidth(doc), y);
      y += 5;
      continue;
    }

    /* ---- headings ---- */
    const heading = /^(#{1,6})\s+(.*)$/.exec(trimmed);

    if (heading) {
      const level = heading[1].length;
      const size = { 1: 13, 2: 12, 3: 11 }[level] ?? 10;

      y = ensureSpace(doc, y + 2, 12);
      y = writeText(doc, heading[2], y, {
        size,
        style: "bold",
        color: level <= 2 ? GREEN : DARK,
        after: 2,
      });
      continue;
    }

    /* ---- bullet list ---- */
    const bullet = /^(\s*)[-*+•]\s+(.*)$/.exec(raw);

    if (bullet) {
      const level = Math.min(Math.floor(bullet[1].length / 2), 3);

      y = writeText(doc, `\u2022  ${bullet[2]}`, y, {
        size: 10,
        indent: 3 + level * 5,
        after: 1,
      });
      continue;
    }

    /* ---- numbered list ---- */
    const numbered = /^\s*(\d+)[.)]\s+(.*)$/.exec(raw);

    if (numbered) {
      y = writeText(doc, `${numbered[1]}.  ${numbered[2]}`, y, {
        size: 10,
        indent: 3,
        after: 1,
      });
      continue;
    }

    /* ---- paragraph ---- */
    y = writeText(doc, trimmed, y, { size: 10, after: 2 });
  }

  return y + 4;
}

/* ================= footer ================= */

function drawFooters(doc) {
  const total = doc.getNumberOfPages();
  const width = doc.internal.pageSize.getWidth();
  const height = doc.internal.pageSize.getHeight();

  for (let page = 1; page <= total; page += 1) {
    doc.setPage(page);

    doc.setDrawColor(...LINE);
    doc.setLineWidth(0.3);
    doc.line(MARGIN, height - 13, width - MARGIN, height - 13);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);

    doc.text("TravelAI - AI Travel Planner", MARGIN, height - 8);
    doc.text(`Page ${page} of ${total}`, width - MARGIN, height - 8, {
      align: "right",
    });
  }
}

/* ================= public API ================= */

function buildFileName(trip) {
  const slug = (value) =>
    clean(value)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

  const parts = ["travelai", slug(trip.destination), trip.startDate]
    .filter(Boolean)
    .join("-");

  return `${parts || "travelai-trip-plan"}.pdf`;
}

export function downloadTripPdf({ tripDetails, travelResult }) {
  const trip = tripDetails || {};
  const result = travelResult || {};

  const doc = new jsPDF({ unit: "mm", format: "a4" });

  doc.setProperties({
    title: `Travel Plan - ${clean(trip.destination) || "Trip"}`,
    subject: "AI generated travel plan",
    creator: "TravelAI",
  });

  let y = drawCover(doc, trip);

  y = drawSummary(doc, trip, y);
  y = drawFlights(doc, result.flight_result, y);
  y = drawTrains(doc, result.train_result, y);
  y = drawHotels(doc, result.hotel_result, y);

  if (typeof result.itinerary === "string" && result.itinerary.trim()) {
    y = sectionHeading(
      doc,
      "Day-by-Day Itinerary",
      y,
      "Your personalized travel schedule"
    );
    y = renderMarkdown(doc, result.itinerary, y);
  }

  if (typeof result.answer === "string" && result.answer.trim()) {
    y = sectionHeading(
      doc,
      "AI Travel Insights",
      y,
      "Recommendations for your trip"
    );
    y = renderMarkdown(doc, result.answer, y);
  }

  y = ensureSpace(doc, y, 14);

  writeText(
    doc,
    "This plan is AI-generated. Please verify travel timings, prices, availability and booking requirements before your journey.",
    y,
    { size: 8, color: MUTED }
  );

  drawFooters(doc);

  doc.save(buildFileName(trip));
}

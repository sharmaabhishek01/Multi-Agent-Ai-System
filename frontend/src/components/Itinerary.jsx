import { useMemo } from "react";
import {
  CalendarDays,
  MapPin,
  Clock,
  Sunrise,
  Sun,
  Moon,
  BedDouble,
  Car,
  Wallet,
  Lightbulb,
  Utensils,
  AlertCircle,
  Info,
} from "lucide-react";

import SectionHeader from "./SectionHeader";
import MarkdownContent from "./MarkdownContent";

const DAY_PATTERN = /^(day\s*\d+|\d{1,2}\s+[a-z]{3,9}|arrival|departure)/i;
const EMPTY_CELL = /^(|-|–|—|n\/a|none)$/i;

/* ---------- parsing helpers ---------- */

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

const cleanLabel = (text = "") =>
  text
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/\*\*/g, "")
    .replace(/^#+\s*/, "")
    .trim();

const cleanCell = (text = "") => text.replace(/<br\s*\/?>/gi, "\n\n").trim();

/*
  Splits the itinerary into text blocks and table blocks.
  A table whose first column looks like "Day 1", "22 Dec" etc. is
  rendered as day cards; any other table becomes a clean data table.
*/
function parseItinerary(itinerary) {
  if (!itinerary || typeof itinerary !== "string") return [];

  const lines = itinerary.split("\n");
  const blocks = [];

  let buffer = [];
  let dayCounter = 0;
  let i = 0;

  const flushText = () => {
    const content = buffer.join("\n").trim();

    if (content) blocks.push({ type: "text", content });

    buffer = [];
  };

  while (i < lines.length) {
    if (!isTableLine(lines[i])) {
      buffer.push(lines[i]);
      i += 1;
      continue;
    }

    const tableLines = [];

    while (i < lines.length && isTableLine(lines[i])) {
      tableLines.push(lines[i]);
      i += 1;
    }

    const rows = tableLines.map(splitCells);

    if (rows.length > 2 && isSeparatorRow(rows[1])) {
      flushText();

      const headers = rows[0];
      const body = rows.slice(2);

      const dayRows = body.filter((row) =>
        DAY_PATTERN.test(cleanLabel(row[0]))
      ).length;

      const isDayTable = dayRows >= Math.ceil(body.length / 2);

      blocks.push({
        type: isDayTable ? "days" : "table",
        headers,
        rows: body,
        startIndex: dayCounter,
      });

      if (isDayTable) dayCounter += body.length;
    } else {
      // Not a valid table, let Markdown handle it as plain text.
      buffer.push(...tableLines);
    }
  }

  flushText();

  return blocks;
}

function getColumnIcon(header = "") {
  const h = header.toLowerCase();

  if (/morning|sunrise/.test(h)) return Sunrise;
  if (/afternoon/.test(h)) return Sun;
  if (/evening|night/.test(h)) return Moon;
  if (/breakfast|lunch|dinner|food|meal|dining/.test(h)) return Utensils;
  if (/stay|hotel|accommodation/.test(h)) return BedDouble;
  if (/transport|commute|travel/.test(h)) return Car;
  if (/cost|budget|price|expense/.test(h)) return Wallet;
  if (/note|tip/.test(h)) return Lightbulb;
  if (/time|duration/.test(h)) return Clock;

  return MapPin;
}

/* ---------- UI pieces ---------- */

function DayCard({ index, label, items }) {
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <header className="flex items-center gap-3 border-b border-green-100 bg-gradient-to-r from-green-50 to-white px-5 py-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-600 text-sm font-bold text-white shadow-sm">
          {index + 1}
        </span>

        <h3 className="min-w-0 break-words text-base font-semibold text-slate-900 sm:text-lg">
          {label}
        </h3>
      </header>

      {items.length > 0 && (
        <div
          className={`grid gap-4 p-5 ${
            items.length === 1 ? "" : "sm:grid-cols-2"
          }`}
        >
          {items.map(({ header, content }, itemIndex) => {
            const Icon = getColumnIcon(header);

            return (
              <div
                key={`${header}-${itemIndex}`}
                className="min-w-0 rounded-xl border border-slate-100 bg-slate-50/60 p-4"
              >
                <div className="mb-2 flex items-center gap-2 text-green-700">
                  <Icon size={16} className="shrink-0" />

                  <h4 className="text-xs font-semibold uppercase tracking-wider">
                    {header || "Details"}
                  </h4>
                </div>

                <MarkdownContent>{content}</MarkdownContent>
              </div>
            );
          })}
        </div>
      )}
    </article>
  );
}

function DataTable({ headers, rows }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50">
          <tr>
            {headers.map((header, index) => (
              <th
                key={`${header}-${index}`}
                className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500"
              >
                {cleanLabel(header)}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="hover:bg-slate-50/60">
              {headers.map((_, cellIndex) => (
                <td
                  key={cellIndex}
                  className="min-w-32 px-4 py-3 align-top text-slate-600"
                >
                  <MarkdownContent>{cleanCell(row[cellIndex])}</MarkdownContent>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- component ---------- */

function Itinerary({ itinerary }) {
  const blocks = useMemo(() => parseItinerary(itinerary), [itinerary]);

  if (!itinerary || typeof itinerary !== "string" || !itinerary.trim()) {
    return null;
  }

  if (/^(error|failed|unable to generate)/i.test(itinerary.trim())) {
    return (
      <section className="rounded-2xl border border-red-200 bg-red-50 p-5">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />

          <p className="break-words text-sm leading-6 text-red-700">
            {itinerary}
          </p>
        </div>
      </section>
    );
  }

  if (blocks.length === 0) return null;

  const totalDays = blocks
    .filter((block) => block.type === "days")
    .reduce((sum, block) => sum + block.rows.length, 0);

  return (
    <section>
      <SectionHeader
        icon={CalendarDays}
        title="Your Travel Itinerary"
        subtitle="Your personalized day-by-day travel schedule"
        badge={
          totalDays > 0
            ? `${totalDays} ${totalDays === 1 ? "day" : "days"}`
            : undefined
        }
      />

      <div className="space-y-5">
        {blocks.map((block, blockIndex) => {
          if (block.type === "days") {
            return (
              <div key={blockIndex} className="space-y-5">
                {block.rows.map((row, rowIndex) => {
                  const items = block.headers
                    .slice(1)
                    .map((header, headerIndex) => ({
                      header: cleanLabel(header),
                      content: cleanCell(row[headerIndex + 1]),
                    }))
                    .filter(({ content }) => !EMPTY_CELL.test(content));

                  return (
                    <DayCard
                      key={rowIndex}
                      index={block.startIndex + rowIndex}
                      label={cleanLabel(row[0]) || `Day ${rowIndex + 1}`}
                      items={items}
                    />
                  );
                })}
              </div>
            );
          }

          if (block.type === "table") {
            return (
              <DataTable
                key={blockIndex}
                headers={block.headers}
                rows={block.rows}
              />
            );
          }

          return (
            <div
              key={blockIndex}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6"
            >
              <MarkdownContent>{block.content}</MarkdownContent>
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm leading-6 text-blue-800">
        <Info size={18} className="mt-0.5 shrink-0" />

        <p>
          This itinerary is AI-generated. Verify travel timings, attractions,
          transportation and booking requirements before your journey.
        </p>
      </div>
    </section>
  );
}

export default Itinerary;

import { tripTitle } from "./format";

function asText(value) {
  if (value == null || value === "") return "";
  return typeof value === "string" ? value : JSON.stringify(value, null, 2);
}

/** The whole trip as one Markdown document (for Copy and Download). */
export function tripToMarkdown(trip) {
  const r = trip.result || {};
  const parts = [`# ${tripTitle(trip.query, 120)}`];

  if (asText(r.answer)) parts.push(`## Your plan\n\n${asText(r.answer)}`);
  if (asText(r.itinerary)) parts.push(`## Itinerary\n\n${asText(r.itinerary)}`);
  if (asText(r.flight_result)) parts.push(`## Flights\n\n${asText(r.flight_result)}`);
  if (asText(r.hotel_result)) parts.push(`## Hotels\n\n${asText(r.hotel_result)}`);

  return parts.join("\n\n") + "\n";
}

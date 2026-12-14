export const EMPTY_DETAILS = {
  from: "",
  to: "",
  start: "",
  end: "",
  travelers: "",
  budget: "",
  styles: [],
};

/**
 * The backend takes ONE free-text string. The optional detail fields are
 * folded into that string as a plain-language line the agents can read.
 */
export function buildQuery(text, details = EMPTY_DETAILS) {
  const d = details;
  const parts = [];

  if (d.from.trim() && d.to.trim()) parts.push(`From ${d.from.trim()} to ${d.to.trim()}`);
  else if (d.to.trim()) parts.push(`Destination: ${d.to.trim()}`);
  else if (d.from.trim()) parts.push(`Departing from ${d.from.trim()}`);

  if (d.start && d.end) parts.push(`Dates: ${d.start} to ${d.end}`);
  else if (d.start) parts.push(`Starting ${d.start}`);

  const n = Number(d.travelers);
  if (n > 0) parts.push(`${n} ${n === 1 ? "traveler" : "travelers"}`);
  if (d.budget.trim()) parts.push(`Budget: ${d.budget.trim()}`);
  if (d.styles.length) parts.push(`Style: ${d.styles.join(", ").toLowerCase()}`);

  const main = text.trim();
  const extra = parts.join(". ");
  if (main && extra) return `${main}\n\nTrip details: ${extra}.`;
  if (extra) return `Plan a trip. ${extra}.`;
  return main;
}

export function countDetails(details) {
  const d = details;
  return [d.from, d.to, d.start, d.end, d.travelers, d.budget].filter((v) => String(v).trim())
    .length + (d.styles.length ? 1 : 0);
}

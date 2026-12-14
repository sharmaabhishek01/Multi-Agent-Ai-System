import { Plane, BedDouble, CalendarRange, Flag } from "lucide-react";

/**
 * The four stages of the LangGraph pipeline in api/main.py, in run order.
 * `id` doubles as the section id on the results page.
 *
 * `startsAt` is the second at which the UI *estimates* that stage begins.
 * The backend is a single blocking request, so progress while waiting is
 * an estimate, never a real signal. The UI says so.
 */
export const AGENTS = [
  {
    id: "flights",
    label: "Flights",
    working: "Looking up live flights",
    summary: "Looks up live flight data from AviationStack.",
    icon: Plane,
    startsAt: 0,
  },
  {
    id: "hotels",
    label: "Hotels",
    working: "Searching the web for places to stay",
    summary: "Searches the web for places to stay with Tavily.",
    icon: BedDouble,
    startsAt: 7,
  },
  {
    id: "itinerary",
    label: "Itinerary",
    working: "Drafting your day-by-day itinerary",
    summary: "Drafts the days from what the first two found.",
    icon: CalendarRange,
    startsAt: 16,
  },
  {
    id: "plan",
    label: "Final plan",
    working: "Writing your final plan",
    summary: "Pulls everything into one clear answer.",
    icon: Flag,
    startsAt: 36,
  },
];

/** Sections on the results page, in reading order (final plan first). */
export const TRIP_SECTIONS = [
  { id: "plan", label: "Your plan", icon: Flag },
  { id: "flights", label: "Flights", icon: Plane },
  { id: "hotels", label: "Hotels", icon: BedDouble },
  { id: "itinerary", label: "Itinerary", icon: CalendarRange },
];

export const EXAMPLE_PROMPTS = [
  "5 days in Goa in January. Mid-range budget, beaches and good food.",
  "A long weekend in Jaipur for two. Heritage hotels, relaxed pace.",
  "One week in Japan in April: Tokyo and Kyoto, first time visiting.",
];

export const TRIP_STYLES = [
  "Relaxed",
  "Adventure",
  "Food",
  "Culture",
  "Family",
  "Luxury",
  "Budget",
];

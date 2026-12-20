import { Plus } from "lucide-react";

import TripOverview from "./TripOverview";
import FlightResults from "./FlightResults";
import TrainResults from "./TrainResults";
import HotelResults from "./HotelResults";
import Itinerary from "./Itinerary";
import TravelMap from "./TravelMap";
import AIResponse from "./AIResponse";

const hasText = (value) => typeof value === "string" && value.trim().length > 0;

function scrollToSection(id) {
  document
    .getElementById(id)
    ?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function TravelResults({ tripDetails, travelResult, onNewTrip }) {
  if (!tripDetails || !travelResult) return null;

  /* Sections in reading order. A section with no content is skipped. */
  const sections = [
    {
      id: "overview",
      label: "Overview",
      content: <TripOverview tripDetails={tripDetails} />,
    },
    {
      id: "flights",
      label: "Flights",
      content: <FlightResults flightResult={travelResult.flight_result} />,
    },
    {
      id: "trains",
      label: "Trains",
      content: travelResult.train_result ? (
        <TrainResults trainResult={travelResult.train_result} />
      ) : null,
    },
    {
      id: "hotels",
      label: "Hotels",
      content: hasText(travelResult.hotel_result) ? (
        <HotelResults hotelResult={travelResult.hotel_result} />
      ) : null,
    },
    {
      id: "itinerary",
      label: "Itinerary",
      content: hasText(travelResult.itinerary) ? (
        <Itinerary itinerary={travelResult.itinerary} />
      ) : null,
    },
    {
      id: "map",
      label: "Map",
      content: tripDetails.destination ? (
        <div className="min-w-0 max-w-full overflow-hidden rounded-2xl">
          <TravelMap
            destination={tripDetails.destination}
            itinerary={travelResult.itinerary}
          />
        </div>
      ) : null,
    },
    {
      id: "insights",
      label: "AI Insights",
      content: hasText(travelResult.answer) ? (
        <AIResponse answer={travelResult.answer} />
      ) : null,
    },
  ].filter((section) => section.content);

  return (
    <div className="min-w-0 space-y-6 sm:space-y-8">
      {/* Title bar */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-green-700">
            Your travel plan is ready
          </p>

          <h2 className="mt-1 break-words text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {tripDetails.destination
              ? `Trip to ${tripDetails.destination}`
              : "Your Trip"}
          </h2>
        </div>

        <button
          type="button"
          onClick={onNewTrip}
          className="flex items-center gap-2 rounded-xl border border-green-200 bg-white px-4 py-2.5 text-sm font-semibold text-green-700 shadow-sm transition hover:bg-green-50"
        >
          <Plus size={17} />
          Plan another trip
        </button>
      </div>

      {/* Quick navigation */}
      <nav
        aria-label="Result sections"
        className="sticky top-16 z-20 -mx-4 border-b border-slate-200 bg-slate-50/90 px-4 py-2.5 backdrop-blur sm:top-20 sm:-mx-6 sm:px-6 md:-mx-8 md:px-8"
      >
        <div className="flex gap-2 overflow-x-auto">
          {sections.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => scrollToSection(id)}
              className="shrink-0 whitespace-nowrap rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 shadow-sm transition hover:border-green-300 hover:bg-green-50 hover:text-green-700 sm:text-sm"
            >
              {label}
            </button>
          ))}
        </div>
      </nav>

      {/* Sections */}
      {sections.map(({ id, content }) => (
        <div
          key={id}
          id={id}
          className="min-w-0 max-w-full scroll-mt-36 sm:scroll-mt-44"
        >
          {content}
        </div>
      ))}
    </div>
  );
}

export default TravelResults;

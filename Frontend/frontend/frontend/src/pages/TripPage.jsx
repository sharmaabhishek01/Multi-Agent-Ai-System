import { Link, useParams } from "react-router-dom";
import { MapPinOff } from "lucide-react";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import RouteLine from "@/components/RouteLine";
import TripHeader from "@/features/trip/TripHeader";
import PlanSection from "@/features/trip/PlanSection";
import FlightsSection from "@/features/trip/FlightsSection";
import HotelsSection from "@/features/trip/HotelsSection";
import ItinerarySection from "@/features/trip/ItinerarySection";
import { TRIP_SECTIONS } from "@/config/agents";
import { useTrips } from "@/context/TripsContext";
import { useActiveSection } from "@/hooks/useActiveSection";

const IDS = TRIP_SECTIONS.map((s) => s.id);

function scrollToSection(id) {
  document.getElementById(id)?.scrollIntoView({ block: "start" });
}

export default function TripPage() {
  const { id } = useParams();
  const { trips } = useTrips();
  const trip = trips.find((t) => t.id === id);
  const active = useActiveSection(IDS);

  if (!trip) {
    return (
      <EmptyState
        icon={MapPinOff}
        title="We can't find that trip"
        action={
          <div className="flex flex-wrap justify-center gap-3">
            <Button as={Link} to="/trips" variant="secondary">
              See saved trips
            </Button>
            <Button as={Link} to="/">
              Plan a new trip
            </Button>
          </div>
        }
      >
        Trips are saved in this browser only, so a link won't open on another device or after you
        clear site data.
      </EmptyState>
    );
  }

  const r = trip.result || {};
  const getState = (item) => (item.id === active ? "active" : "pending");

  return (
    <>
      <TripHeader trip={trip} />

      {/* Mobile section nav */}
      <nav
        aria-label="Sections"
        className="no-print sticky top-16 z-20 border-b border-line bg-bg/90 backdrop-blur lg:hidden"
      >
        <ul className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-5 py-2.5 sm:px-8">
          {TRIP_SECTIONS.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => scrollToSection(s.id)}
                aria-current={active === s.id ? "location" : undefined}
                className={`h-9 rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors ${
                  active === s.id ? "bg-sun text-on-sun" : "bg-surface text-ink-2 border border-line"
                }`}
              >
                {s.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="print-full mx-auto grid max-w-6xl gap-12 px-5 py-10 sm:px-8 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-14">
        <aside className="no-print hidden lg:block">
          <div className="sticky top-28">
            <p className="mb-4 text-sm font-semibold text-ink-3">On this page</p>
            <RouteLine
              variant="nav"
              label="Sections"
              items={TRIP_SECTIONS}
              getState={getState}
              onSelect={scrollToSection}
            />
          </div>
        </aside>

        <div className="min-w-0 space-y-16">
          <PlanSection result={r} />
          <FlightsSection raw={r.flight_result} />
          <HotelsSection raw={r.hotel_result} />
          <ItinerarySection text={r.itinerary} />
        </div>
      </div>
    </>
  );
}

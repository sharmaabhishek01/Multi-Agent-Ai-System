
import { useEffect, useRef, useState } from "react";

import {
  Plane,
  MapPin,
  Clock,
  Plus,
  Menu,
  Sparkles,
  Train,
  BedDouble,
  X,
} from "lucide-react";

import TravelForm from "./components/TravelForm";
import TripOverview from "./components/TripOverview";
import FlightResults from "./components/FlightResults";
import TrainResults from "./components/TrainResults";
import HotelResults from "./components/HotelResults";
import Itinerary from "./components/Itinerary";
import TripHistory from "./components/TripHistory";
import AIResponse from "./components/AIResponse";
import Loading from "./components/Loading";
import TravelMap from "./components/TravelMap";

import { planTravel } from "./services/api";

/* ---------- helpers ---------- */

const generateId = () => {
  try {
    if (typeof crypto !== "undefined" && crypto.randomUUID) {
      return crypto.randomUUID();
    }
  } catch {
    /* fall through */
  }

  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
};

const getErrorMessage = (err) => {
  const fallback = "Unable to generate your travel plan. Please try again.";
  const detail = err?.response?.data?.detail;

  if (typeof detail === "string" && detail.trim()) return detail;

  if (Array.isArray(detail) && detail.length) {
    const msgs = detail
      .map((d) => (typeof d === "string" ? d : d?.msg))
      .filter(Boolean);

    if (msgs.length) return msgs.join(". ");
  }

  if (!err?.response && err?.request) {
    return "Cannot reach the server. Check your connection and try again.";
  }

  return fallback;
};

const NAV_ITEMS = [
  { id: "plan", label: "Plan a Trip", icon: MapPin },
  { id: "history", label: "Trip History", icon: Clock },
];

/* ---------- component ---------- */

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activePage, setActivePage] = useState("plan");

  const [loading, setLoading] = useState(false);
  const [travelResult, setTravelResult] = useState(null);
  const [tripDetails, setTripDetails] = useState(null);
  const [error, setError] = useState("");

  const [threadId] = useState(generateId);

  const requestIdRef = useRef(0);
  const mainRef = useRef(null);

  const showLabels = sidebarOpen || mobileMenuOpen;

  /* Close mobile drawer with Escape, and when resizing to desktop */
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };

    const onResize = () => {
      if (window.innerWidth >= 768) setMobileMenuOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  /* Prevent background scrolling when mobile drawer is open */
  useEffect(() => {
    const original = document.body.style.overflow;

    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.body.style.overflow = original;
    };
  }, [mobileMenuOpen]);

  /* Scroll to top when page or result changes */
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [activePage, travelResult]);

  /* ---------- Plan Travel ---------- */

  const handlePlanTravel = async (query, formData) => {
    const currentRequest = ++requestIdRef.current;

    try {
      setLoading(true);
      setError("");
      setTravelResult(null);
      setTripDetails(formData);
      setActivePage("plan");
      setMobileMenuOpen(false);

      const result = await planTravel(query, threadId);

      if (currentRequest !== requestIdRef.current) return;

      setTravelResult(result?.data ?? null);
    } catch (err) {
      if (currentRequest !== requestIdRef.current) return;

      console.error("Travel planning error:", err);
      setError(getErrorMessage(err));
    } finally {
      if (currentRequest === requestIdRef.current) {
        setLoading(false);
      }
    }
  };

  /* ---------- New Trip ---------- */

  const handleNewTrip = () => {
    requestIdRef.current += 1;

    setLoading(false);
    setTravelResult(null);
    setTripDetails(null);
    setError("");
    setActivePage("plan");
    setMobileMenuOpen(false);
  };

  /* ---------- Navigation ---------- */

  const handleNavigation = (page) => {
    setActivePage(page);
    setMobileMenuOpen(false);
  };

  /* ---------- UI ---------- */

  return (
    <div className="min-h-screen w-full bg-slate-50 text-slate-800">
      <div className="flex min-h-screen w-full">

        {/* Mobile Overlay */}
        {mobileMenuOpen && (
          <div
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
            className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm md:hidden"
          />
        )}

        {/* Sidebar */}
        <aside
          aria-label="Sidebar"
          className={`
            fixed inset-y-0 left-0 z-50 w-64 max-w-[85vw]
            flex flex-col overflow-y-auto overflow-x-hidden
            border-r border-slate-200 bg-white shadow-sm
            transition-all duration-300
            md:sticky md:top-0 md:h-screen md:max-w-none md:shrink-0 md:self-start md:translate-x-0 md:visible
            ${mobileMenuOpen ? "visible translate-x-0" : "invisible -translate-x-full"}
            ${sidebarOpen ? "md:w-64" : "md:w-20"}
          `}
        >
          {/* Logo */}
          <div className="flex h-20 shrink-0 items-center justify-between border-b border-slate-100 p-5">
            <div className="flex items-center gap-3">
              <div className="shrink-0 rounded-xl bg-green-600 p-2 text-white shadow-sm">
                <Plane size={22} />
              </div>

              {showLabels && (
                <span className="whitespace-nowrap text-lg font-bold tracking-tight text-slate-800">
                  Travel<span className="text-green-600">AI</span>
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close menu"
              className="rounded-lg p-2 text-slate-500 transition hover:bg-green-50 hover:text-green-700 md:hidden"
            >
              <X size={20} />
            </button>
          </div>

          {/* New Trip */}
          <div className="p-4">
            <button
              type="button"
              onClick={handleNewTrip}
              aria-label="New Trip"
              title="New Trip"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3 font-medium text-white shadow-sm transition hover:bg-green-700"
            >
              <Plus size={18} className="shrink-0" />
              {showLabels && (
                <span className="whitespace-nowrap">New Trip</span>
              )}
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-2 px-4" aria-label="Main">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = activePage === id;

              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleNavigation(id)}
                  aria-current={active ? "page" : undefined}
                  aria-label={label}
                  title={label}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left font-medium transition ${showLabels ? "" : "justify-center"
                    } ${active
                      ? "bg-green-50 text-green-700"
                      : "text-slate-500 hover:bg-slate-50 hover:text-green-700"
                    }`}
                >
                  <Icon size={19} className="shrink-0" />

                  {showLabels && (
                    <span className="whitespace-nowrap">{label}</span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="shrink-0 border-t border-slate-100 p-4 text-xs text-slate-400">
            {showLabels && `AI Travel Planner \u00b7 \u00a9 ${new Date().getFullYear()}`}
          </div>
        </aside>

        {/* Main Content */}
        <main
          ref={mainRef}
          className="min-w-0 flex-1 overflow-x-clip"
        >
          {/* Header */}
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-slate-200 bg-white/95 px-3 shadow-sm backdrop-blur sm:h-20 sm:px-6 md:px-8">
            <div className="flex min-w-0 items-center gap-2 sm:gap-3 md:gap-4">

              {/* Mobile Menu */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open menu"
                aria-expanded={mobileMenuOpen}
                className="rounded-lg p-2 text-slate-600 transition hover:bg-green-50 hover:text-green-700 md:hidden"
              >
                <Menu size={22} />
              </button>

              {/* Desktop Sidebar Toggle */}
              <button
                type="button"
                onClick={() => setSidebarOpen((v) => !v)}
                aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
                aria-expanded={sidebarOpen}
                className="hidden rounded-lg p-2 text-slate-600 transition hover:bg-green-50 hover:text-green-700 md:block"
              >
                <Menu size={21} />
              </button>

              <div className="min-w-0">
                <h1 className="truncate text-base font-semibold text-slate-800 md:text-lg">
                  AI Travel Planner
                </h1>

                <p className="hidden truncate text-xs text-slate-500 sm:block">
                  Your next journey starts here
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-green-100 bg-green-50 px-2.5 py-1.5 text-xs font-medium text-green-700 sm:gap-2 sm:px-3 sm:py-2 sm:text-sm">
              <Sparkles size={16} className="text-green-600" />
              <span className="hidden min-[360px]:inline">
                AI Powered
              </span>
            </div>
          </header>

          {/* Plan a Trip */}
          {activePage === "plan" && (
            <section className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8 md:px-8 md:py-10">

              {/* Hero */}
              {!travelResult && (
                <div className="mb-8 text-center sm:mb-10">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-green-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-green-700">
                    <Sparkles size={13} />
                    Smart Travel Planning
                  </span>

                  <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl md:text-5xl">
                    Plan your perfect trip with{" "}
                    <span className="bg-gradient-to-r from-green-600 to-emerald-500 bg-clip-text text-transparent">
                      AI
                    </span>
                  </h2>

                  <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base md:text-lg">
                    Tell us where you want to go. Our AI travel assistant finds
                    the best flights, trains and hotels, then builds a
                    personalized day-by-day itinerary for you.
                  </p>

                  <ul className="mt-6 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
                    {[
                      { label: "Flights", icon: Plane },
                      { label: "Trains", icon: Train },
                      { label: "Hotels", icon: BedDouble },
                      { label: "Itineraries", icon: MapPin },
                    ].map(({ label, icon: Icon }) => (
                      <li
                        key={label}
                        className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 shadow-sm sm:text-sm"
                      >
                        <Icon size={15} className="text-green-600" />
                        {label}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Travel Form */}
              {!travelResult && (
                <TravelForm
                  onSubmit={handlePlanTravel}
                  loading={loading}
                />
              )}

              {/* Loading */}
              {loading && <Loading />}

              {/* Error */}
              {error && (
                <div
                  role="alert"
                  className="mt-6 break-words rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 shadow-sm"
                >
                  {error}
                </div>
              )}

              {/* Results */}
              {tripDetails && (loading || travelResult) && (
                <div className="mt-8 min-w-0 space-y-6 sm:space-y-8">

                  {/* Flight Results */}
                  <div className="min-w-0 max-w-full overflow-x-auto">
                    <FlightResults
                      flightResult={travelResult?.flight_result}
                      loading={loading}
                    />
                  </div>

                  {/* Remaining Travel Results */}
                  {travelResult && !loading && (
                    <>
                      {/* Trip Overview */}
                      <TripOverview tripDetails={tripDetails} />

                      {/* Travel Map */}
                      <div className="min-w-0 max-w-full overflow-hidden rounded-2xl">
                        <TravelMap
                          destination={tripDetails?.destination}
                          itinerary={travelResult.itinerary}
                        />
                      </div>

                      {/* Train Results */}
                      <div className="min-w-0 max-w-full overflow-x-auto">
                        <TrainResults
                          trainResult={travelResult?.train_result}
                        />
                      </div>

                      {/* Hotel Results */}
                      <div className="min-w-0 max-w-full overflow-x-auto">
                        <HotelResults
                          hotelResult={travelResult?.hotel_result}
                          loading={loading}
                        />
                      </div>

                      {/* Itinerary */}
                      <Itinerary
                        itinerary={travelResult?.itinerary}
                        loading={loading}
                      />

                      {/* AI Response */}
                      <AIResponse
                        answer={travelResult?.answer}
                        loading={loading}
                      />
                    </>
                  )}
                </div>
              )}
            </section>
          )}

          {/* Trip History */}
          {activePage === "history" && (
            <TripHistory onBack={handleNewTrip} />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;

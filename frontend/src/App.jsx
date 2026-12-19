
import { useState } from "react";

import {
  Plane,
  MapPin,
  Clock,
  Plus,
  Menu,
  Sparkles,
  X,
} from "lucide-react";

import TravelForm from "./components/TravelForm";
import TripOverview from "./components/TripOverview";
import FlightResults from "./components/FlightResults";
import HotelResults from "./components/HotelResults";
import Itinerary from "./components/Itinerary";
import TripHistory from "./components/TripHistory";
import AIResponse from "./components/AIResponse";
import Loading from "./components/Loading";
import TravelMap from "./components/TravelMap";

import { planTravel } from "./services/api";

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activePage, setActivePage] = useState("plan");

  const [loading, setLoading] = useState(false);
  const [travelResult, setTravelResult] = useState(null);
  const [tripDetails, setTripDetails] = useState(null);
  const [error, setError] = useState("");

  const [threadId] = useState(() => crypto.randomUUID());

  const handlePlanTravel = async (query, formData) => {
    try {
      setLoading(true);
      setError("");
      setTravelResult(null);
      setTripDetails(formData);
      setActivePage("plan");
      setMobileMenuOpen(false);

      const result = await planTravel(query, threadId);

      setTravelResult(result.data);
    } catch (err) {
      console.error("Travel planning error:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to generate your travel plan. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleNewTrip = () => {
    setTravelResult(null);
    setTripDetails(null);
    setError("");
    setActivePage("plan");
    setMobileMenuOpen(false);
  };

  const handleNavigation = (page) => {
    setActivePage(page);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">

      <div className="flex min-h-screen">

        {/* Mobile Overlay */}
        {mobileMenuOpen && (
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm md:hidden"
          />
        )}

        {/* Sidebar */}
        <aside
          className={`
            fixed inset-y-0 left-0 z-50
            flex flex-col border-r border-slate-200 bg-white
            shadow-sm transition-all duration-300
            md:sticky md:top-0 md:h-screen md:translate-x-0
            ${mobileMenuOpen
              ? "translate-x-0 w-64"
              : "-translate-x-full w-64"
            }
            ${sidebarOpen ? "md:w-64" : "md:w-20"
            }
          `}
        >

          {/* Logo */}
          <div className="flex h-20 items-center justify-between border-b border-slate-100 p-5">

            <div className="flex items-center gap-3">

              <div className="rounded-xl bg-green-600 p-2 text-white shadow-sm">
                <Plane size={22} />
              </div>

              {(sidebarOpen || mobileMenuOpen) && (
                <span className="text-lg font-bold tracking-tight text-slate-800">
                  Travel<span className="text-green-600">AI</span>
                </span>
              )}

            </div>

            <button
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg p-2 text-slate-500 transition hover:bg-green-50 hover:text-green-700 md:hidden"
            >
              <X size={20} />
            </button>

          </div>

          {/* New Trip */}
          <div className="p-4">

            <button
              onClick={handleNewTrip}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3 font-medium text-white shadow-sm transition hover:bg-green-700"
            >
              <Plus size={18} />

              {(sidebarOpen || mobileMenuOpen) && "New Trip"}
            </button>

          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-2 px-4">

            <button
              onClick={() => handleNavigation("plan")}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left font-medium transition ${activePage === "plan"
                ? "bg-green-50 text-green-700"
                : "text-slate-500 hover:bg-slate-50 hover:text-green-700"
                }`}
            >
              <MapPin size={19} />

              {(sidebarOpen || mobileMenuOpen) && "Plan a Trip"}
            </button>

            <button
              onClick={() => handleNavigation("history")}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left font-medium transition ${activePage === "history"
                ? "bg-green-50 text-green-700"
                : "text-slate-500 hover:bg-slate-50 hover:text-green-700"
                }`}
            >
              <Clock size={19} />

              {(sidebarOpen || mobileMenuOpen) && "Trip History"}
            </button>

          </nav>

          {/* Footer */}
          <div className="border-t border-slate-100 p-4 text-xs text-slate-400">
            {(sidebarOpen || mobileMenuOpen) && "AI Travel Planner"}
          </div>

        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1">

          {/* Header */}
          <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-4 shadow-sm backdrop-blur md:px-8">

            <div className="flex min-w-0 items-center gap-3 md:gap-4">

              {/* Mobile Menu */}
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-lg p-2 text-slate-600 transition hover:bg-green-50 hover:text-green-700 md:hidden"
              >
                <Menu size={22} />
              </button>

              {/* Desktop Sidebar Toggle */}
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="hidden rounded-lg p-2 text-slate-600 transition hover:bg-green-50 hover:text-green-700 md:block"
              >
                <Menu size={21} />
              </button>

              <div className="min-w-0">

                <h1 className="truncate text-base font-semibold text-slate-800 md:text-lg">
                  AI Travel Planner
                </h1>

                <p className="hidden text-xs text-slate-500 sm:block">
                  Your next journey starts here
                </p>

              </div>

            </div>

            <div className="flex shrink-0 items-center gap-2 rounded-full border border-green-100 bg-green-50 px-2.5 py-2 text-xs font-medium text-green-700 sm:px-3 sm:text-sm">

              <Sparkles size={16} className="text-green-600" />

              <span>AI Powered</span>

            </div>

          </header>

          {/* Plan a Trip */}
          {activePage === "plan" && (

            <section className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 md:px-8 md:py-12">

              {/* Hero */}
              {!travelResult && (
                <div className="mb-8 text-center md:mb-10">

                  <div className="mb-5 inline-flex rounded-2xl bg-green-100 p-4 text-green-700">
                    <Plane size={32} />
                  </div>

                  <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl md:text-5xl">
                    Explore the world with{" "}
                    <span className="text-green-600">AI</span>
                  </h2>

                  <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
                    Tell us where you want to go. Your AI travel assistant
                    will help you discover flights, hotels, and personalized
                    travel itineraries.
                  </p>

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
                <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  {error}
                </div>
              )}

              {/* Results */}
              {tripDetails && (loading || travelResult) && (
                <div className="space-y-8">

                  {/* Flight Results and Loading State */}
                  <FlightResults
                    flightResult={travelResult?.flight_result}
                    loading={loading}
                  />

                  {/* Remaining Travel Results */}
                  {travelResult && !loading && (
                    <>
                      <TripOverview tripDetails={tripDetails} />

                      <TravelMap
                        destination={tripDetails?.destination}
                        itinerary={travelResult.itinerary}
                      />

                      <HotelResults
                        hotelResult={travelResult?.hotel_result}
                        loading={loading}
                      />

                      <Itinerary
                        itinerary={travelResult?.itinerary}
                        loading={loading}
                      />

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

            <TripHistory
              onBack={handleNewTrip}
            />

          )}

        </main>

      </div>

    </div>
  );
}

export default App;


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
import FlightResults from "./components/FlightResults";
import HotelResults from "./components/HotelResults";
import Itinerary from "./components/Itinerary";
import TripHistory from "./components/TripHistory";
import AIResponse from "./components/AIResponse";
import Loading from "./components/Loading";

import { planTravel } from "./services/api";

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activePage, setActivePage] = useState("plan");

  const [loading, setLoading] = useState(false);
  const [travelResult, setTravelResult] = useState(null);
  const [error, setError] = useState("");

  const [threadId] = useState(() => crypto.randomUUID());

  const handlePlanTravel = async (query) => {
    try {
      setLoading(true);
      setError("");
      setTravelResult(null);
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
    setError("");
    setActivePage("plan");
    setMobileMenuOpen(false);
  };

  const handleNavigation = (page) => {
    setActivePage(page);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">

      <div className="flex min-h-screen">

        {/* Mobile Overlay */}
        {mobileMenuOpen && (
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 z-40 bg-black/60 md:hidden"
          />
        )}

        {/* Sidebar */}
        <aside
          className={`
            fixed inset-y-0 left-0 z-50
            flex flex-col border-r border-white/10 bg-slate-900
            transition-all duration-300
            md:sticky md:top-0 md:h-screen md:translate-x-0
            ${
              mobileMenuOpen
                ? "translate-x-0 w-64"
                : "-translate-x-full w-64"
            }
            ${
              sidebarOpen ? "md:w-64" : "md:w-20"
            }
          `}
        >

          {/* Logo */}
          <div className="flex h-20 items-center justify-between border-b border-white/10 p-5">

            <div className="flex items-center gap-3">

              <div className="rounded-xl bg-blue-500 p-2">
                <Plane size={22} />
              </div>

              {(sidebarOpen || mobileMenuOpen) && (
                <span className="text-lg font-bold">
                  TravelAI
                </span>
              )}

            </div>

            <button
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg p-2 text-slate-400 hover:bg-white/10 md:hidden"
            >
              <X size={20} />
            </button>

          </div>

          {/* New Trip */}
          <div className="p-4">

            <button
              onClick={handleNewTrip}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 font-medium transition hover:bg-blue-500"
            >
              <Plus size={18} />

              {(sidebarOpen || mobileMenuOpen) && "New Trip"}
            </button>

          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-2 px-4">

            <button
              onClick={() => handleNavigation("plan")}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${
                activePage === "plan"
                  ? "bg-white/10 text-white"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <MapPin size={19} />

              {(sidebarOpen || mobileMenuOpen) && "Plan a Trip"}
            </button>

            <button
              onClick={() => handleNavigation("history")}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${
                activePage === "history"
                  ? "bg-white/10 text-white"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Clock size={19} />

              {(sidebarOpen || mobileMenuOpen) && "Trip History"}
            </button>

          </nav>

          {/* Footer */}
          <div className="border-t border-white/10 p-4 text-xs text-slate-500">
            {(sidebarOpen || mobileMenuOpen) && "AI Travel Planner"}
          </div>

        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1">

          {/* Header */}
          <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-white/10 bg-slate-950/95 px-4 backdrop-blur md:px-8">

            <div className="flex min-w-0 items-center gap-3 md:gap-4">

              {/* Mobile Menu */}
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-lg p-2 text-slate-300 hover:bg-white/10 md:hidden"
              >
                <Menu size={22} />
              </button>

              {/* Desktop Sidebar Toggle */}
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="hidden rounded-lg p-2 text-slate-300 hover:bg-white/10 md:block"
              >
                <Menu size={21} />
              </button>

              <div className="min-w-0">

                <h1 className="truncate text-base font-semibold md:text-lg">
                  AI Travel Planner
                </h1>

                <p className="hidden text-xs text-slate-400 sm:block">
                  Your next journey starts here
                </p>

              </div>

            </div>

            <div className="flex shrink-0 items-center gap-2 rounded-full border border-white/10 bg-white/5 px-2.5 py-2 text-xs text-slate-300 sm:px-3 sm:text-sm">

              <Sparkles size={16} className="text-blue-400" />

              <span>AI Powered</span>

            </div>

          </header>

          {/* Plan a Trip */}
          {activePage === "plan" && (

            <section className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 md:px-8 md:py-12">

              {/* Hero */}
              <div className="mb-8 text-center md:mb-10">

                <div className="mb-5 inline-flex rounded-2xl bg-blue-500/10 p-4 text-blue-400">

                  <Plane size={32} />

                </div>

                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">

                  Explore the world with{" "}

                  <span className="text-blue-400">
                    AI
                  </span>

                </h2>

                <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">

                  Tell us where you want to go. Your AI travel assistant
                  will help you discover flights, hotels, and personalized
                  travel itineraries.

                </p>

              </div>

              {/* Travel Form */}
              <TravelForm
                onSubmit={handlePlanTravel}
                loading={loading}
              />

              {/* Loading */}
              {loading && <Loading />}

              {/* Error */}
              {error && (

                <div className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">

                  {error}

                </div>

              )}

              {/* Results */}
              {travelResult && !loading && (

                <div className="space-y-8">

                  <FlightResults
                    flightResult={travelResult.flight_result}
                  />

                  <HotelResults
                    hotelResult={travelResult.hotel_result}
                  />

                  <Itinerary
                    itinerary={travelResult.itinerary}
                  />

                  <AIResponse
                    answer={travelResult.answer}
                  />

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

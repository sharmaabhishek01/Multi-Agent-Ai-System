
import { useState } from "react";
import {
  Plane,
  MapPin,
  Clock,
  Plus,
  Menu,
  Sparkles,
} from "lucide-react";

import TravelForm from "./components/TravelForm";
import FlightResults from "./components/FlightResults";
import HotelResults from "./components/HotelResults";
import Itinerary from "./components/Itinerary";
import TripHistory from "./components/TripHistory";

import { planTravel } from "./services/api";

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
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

      const result = await planTravel(query, threadId);

      setTravelResult(result.data);
      setActivePage("plan");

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
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside
          className={`${
            sidebarOpen ? "w-64" : "w-20"
          } hidden md:flex flex-col border-r border-white/10 bg-slate-900 transition-all duration-300`}
        >
          <div className="flex items-center gap-3 border-b border-white/10 p-5">
            <div className="rounded-xl bg-blue-500 p-2">
              <Plane size={22} />
            </div>

            {sidebarOpen && (
              <span className="text-lg font-bold">TravelAI</span>
            )}
          </div>

          <div className="p-4">
            <button
              onClick={handleNewTrip}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 font-medium transition hover:bg-blue-500"
            >
              <Plus size={18} />
              {sidebarOpen && "New Trip"}
            </button>
          </div>

          <nav className="flex-1 space-y-2 px-4">

            {/* Plan a Trip */}
            <button
              onClick={() => setActivePage("plan")}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${
                activePage === "plan"
                  ? "bg-white/10 text-white"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <MapPin size={19} />
              {sidebarOpen && "Plan a Trip"}
            </button>

            {/* Trip History */}
            <button
              onClick={() => setActivePage("history")}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${
                activePage === "history"
                  ? "bg-white/10 text-white"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Clock size={19} />
              {sidebarOpen && "Trip History"}
            </button>

          </nav>

          <div className="border-t border-white/10 p-4 text-xs text-slate-500">
            {sidebarOpen && "AI Travel Planner"}
          </div>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1">

          {/* Header */}
          <header className="flex h-20 items-center justify-between border-b border-white/10 px-5 md:px-8">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="rounded-lg p-2 text-slate-300 hover:bg-white/10"
              >
                <Menu size={21} />
              </button>

              <div>
                <h1 className="text-lg font-semibold">
                  AI Travel Planner
                </h1>

                <p className="text-xs text-slate-400">
                  Your next journey starts here
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-300">
              <Sparkles size={16} className="text-blue-400" />
              AI Powered
            </div>
          </header>

          {/* Plan a Trip Page */}
          {activePage === "plan" && (
            <section className="mx-auto max-w-5xl px-5 py-12 md:px-8">

              <div className="mb-10 text-center">
                <div className="mb-5 inline-flex rounded-2xl bg-blue-500/10 p-4 text-blue-400">
                  <Plane size={32} />
                </div>

                <h2 className="text-3xl font-bold tracking-tight md:text-5xl">
                  Explore the world with{" "}
                  <span className="text-blue-400">AI</span>
                </h2>

                <p className="mx-auto mt-4 max-w-2xl text-slate-400">
                  Tell us where you want to go. Your AI travel assistant
                  will help you discover flights, hotels, and personalized
                  travel itineraries.
                </p>
              </div>

              <TravelForm
                onSubmit={handlePlanTravel}
                loading={loading}
              />

              {error && (
                <div className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-400">
                  {error}
                </div>
              )}

              {travelResult && (
                <>
                  <FlightResults
                    flightResult={travelResult.flight_result}
                  />

                  <HotelResults
                    hotelResult={travelResult.hotel_result}
                  />

                  <Itinerary
                    itinerary={travelResult.itinerary}
                  />

                  <div className="mt-8 rounded-2xl border border-white/10 bg-slate-900 p-6">
                    <div className="mb-5 flex items-center gap-2">
                      <Sparkles className="text-blue-400" size={22} />

                      <h3 className="text-xl font-semibold text-blue-400">
                        Your AI Travel Overview
                      </h3>
                    </div>

                    <div className="whitespace-pre-wrap break-words leading-7 text-slate-300">
                      {travelResult.answer || "No answer returned."}
                    </div>
                  </div>
                </>
              )}

            </section>
          )}

          {/* Trip History Page */}
          {activePage === "history" && (
            <TripHistory onBack={handleNewTrip} />
          )}

        </main>
      </div>
    </div>
  );
}

export default App;

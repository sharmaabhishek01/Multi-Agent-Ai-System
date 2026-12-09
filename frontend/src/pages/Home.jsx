
import { useState, useRef } from "react";

import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import AgentCards from "../components/AgentCards";
import Loading from "../components/Loading";
import ResultCard from "../components/ResultCard";
import Footer from "../components/Footer";

import { planTravel } from "../services/TravelServices";

function Home() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const resultRef = useRef(null);

  // Maintain the same thread ID during this page session
  const [threadId] = useState(() => {
    return crypto.randomUUID();
  });

  const handlePlanTravel = async () => {
    // Prevent empty requests and duplicate submissions
    if (!query.trim() || loading) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await planTravel(query.trim(), threadId);

      if (!data) {
        throw new Error("The server returned an empty response.");
      }

      setResult(data);

      // Scroll to results after rendering
      setTimeout(() => {
        resultRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);

    } catch (err) {
      console.error("Travel planning error:", err);

      setError(
        err.response?.data?.detail ||
        err.message ||
        "Unable to generate your travel plan."
      );

    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    if (loading) return;

    setQuery("");
    setResult(null);
    setError("");
  };

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Navigation */}
      <Navbar />

      {/* Main Hero Section */}
      <Hero
        query={query}
        setQuery={setQuery}
        onSubmit={handlePlanTravel}
        loading={loading}
      />

      {/* AI Agent Information */}
      <AgentCards />

      {/* Loading State */}
      {loading && <Loading />}

      {/* Error Message */}
      {error && (
        <div className="mx-auto my-8 max-w-3xl rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
          <h3 className="font-semibold">
            Travel Planning Failed
          </h3>

          <p className="mt-2 text-sm">
            {error}
          </p>

          <button
            onClick={handlePlanTravel}
            className="mt-4 rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Results Dashboard */}
      {result && (
        <div ref={resultRef}>
          <ResultCard result={result} />

          <div className="mx-auto max-w-7xl px-6 pb-12 text-center">
            <button
              onClick={handleReset}
              className="rounded-xl bg-blue-600 px-7 py-3 font-semibold text-white transition hover:bg-blue-700"
            >
              Plan Another Trip
            </button>
          </div>
        </div>
      )}

      {/* Footer */}
      <Footer />

    </div>
  );
}

export default Home;

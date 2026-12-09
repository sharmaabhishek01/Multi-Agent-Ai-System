
import { MapPin, Sparkles, ArrowRight, LoaderCircle } from "lucide-react";

function Hero({
  query = "",
  setQuery = () => {},
  onSubmit = () => {},
  loading = false,
}) {

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-900 px-6 py-24 text-white"
    >

      {/* Background Decoration */}
      <div className="absolute -left-32 top-10 h-80 w-80 rounded-full bg-blue-500/20 blur-3xl"></div>
      <div className="absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-indigo-400/20 blur-3xl"></div>

      <div className="relative mx-auto max-w-5xl text-center">

        {/* Badge */}
        <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-300/20 bg-white/10 px-5 py-2 text-sm text-blue-200 backdrop-blur">
          <Sparkles size={16} />
          Powered by Multi-Agent AI
        </div>

        {/* Heading */}
        <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-7xl">
          Explore the World.
          <span className="mt-2 block text-blue-400">
            Let AI Plan It.
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
          Your intelligent travel companion. Discover flights, find hotels,
          and create personalized itineraries with the power of AI agents.
        </p>

        {/* Search Form */}
        <form
          id="planner"
          onSubmit={handleSubmit}
          className="mx-auto mt-12 max-w-3xl rounded-2xl bg-white p-2 shadow-2xl shadow-black/20 sm:flex sm:items-center"
        >

          <div className="flex flex-1 items-center gap-3 px-4">
            <MapPin className="shrink-0 text-blue-600" size={23} />

            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Where do you want to travel?"
              className="w-full border-none bg-transparent py-4 text-base text-slate-900 outline-none placeholder:text-slate-400"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-4 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {loading ? (
              <>
                <LoaderCircle className="animate-spin" size={19} />
                Planning...
              </>
            ) : (
              <>
                Plan My Trip
                <ArrowRight size={19} />
              </>
            )}
          </button>

        </form>

        {/* Suggested Searches */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3 text-sm">
          <span className="text-slate-400">Popular ideas:</span>

          {[
            "Paris for 5 days",
            "Goa weekend trip",
            "Tokyo adventure",
          ].map((place) => (
            <button
              key={place}
              onClick={() => setQuery(place)}
              className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-slate-200 transition hover:border-blue-400 hover:bg-blue-500/20"
            >
              {place}
            </button>
          ))}
        </div>

      </div>
    </section>
  );
}

export default Hero;

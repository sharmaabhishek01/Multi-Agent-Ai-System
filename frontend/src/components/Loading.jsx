
import { LoaderCircle, Sparkles } from "lucide-react";

function Loading() {
  return (
    <section className="bg-slate-50 px-6 py-16">

      <div className="mx-auto max-w-3xl rounded-3xl border border-blue-100 bg-white p-10 text-center shadow-lg">

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100">
          <LoaderCircle
            size={35}
            className="animate-spin text-blue-600"
          />
        </div>

        <h2 className="mt-6 text-2xl font-bold text-slate-900">
          Planning Your Journey
        </h2>

        <p className="mt-3 text-slate-500">
          Your AI agents are working together to create your personalized
          travel experience.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">

          {["Finding Flights", "Searching Hotels", "Building Itinerary"].map(
            (step) => (
              <div
                key={step}
                className="flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700"
              >
                <Sparkles size={14} />
                {step}
              </div>
            )
          )}

        </div>

        <div className="mt-8 h-2 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full w-2/3 animate-pulse rounded-full bg-blue-600"></div>
        </div>

        <p className="mt-3 text-xs text-slate-400">
          Please wait while we process your travel request...
        </p>

      </div>

    </section>
  );
}

export default Loading;

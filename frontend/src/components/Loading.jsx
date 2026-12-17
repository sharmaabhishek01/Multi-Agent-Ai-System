
import { Plane, Sparkles } from "lucide-react";

function Loading() {
  return (
    <div className="mt-10 flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/70 p-8 text-center">

      <div className="relative mb-8">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-violet-500/10">
          <Plane className="h-9 w-9 animate-pulse text-violet-400" />
        </div>

        <Sparkles className="absolute -right-3 -top-2 h-6 w-6 animate-pulse text-amber-400" />
      </div>

      <h2 className="text-xl font-semibold text-white">
        Planning Your Journey
      </h2>

      <p className="mt-3 max-w-md text-sm leading-6 text-slate-400">
        Our AI travel assistant is researching flights, hotels,
        and creating a personalized itinerary for you.
      </p>

      <div className="mt-7 h-1.5 w-48 overflow-hidden rounded-full bg-slate-800">
        <div className="h-full w-1/2 animate-pulse rounded-full bg-violet-500" />
      </div>

      <p className="mt-3 text-xs text-slate-500">
        Please wait while we prepare your travel plan...
      </p>
    </div>
  );
}

export default Loading;

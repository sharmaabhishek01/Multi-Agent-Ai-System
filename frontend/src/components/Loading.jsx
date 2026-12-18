
import { Plane, Sparkles } from "lucide-react";

function Loading() {
  return (
    <div className="mt-10 flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">

      <div className="relative mb-8">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-50">
          <Plane className="h-9 w-9 animate-pulse text-green-700" />
        </div>

        <Sparkles className="absolute -right-3 -top-2 h-6 w-6 animate-pulse text-amber-500" />
      </div>

      <h2 className="text-xl font-semibold text-slate-800">
        Planning Your Journey
      </h2>

      <p className="mt-3 max-w-md text-sm leading-6 text-slate-500">
        Our AI travel assistant is researching flights, hotels,
        and creating a personalized itinerary for you.
      </p>

      <div className="mt-7 h-1.5 w-48 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full w-1/2 animate-pulse rounded-full bg-green-600" />
      </div>

      <p className="mt-3 text-xs text-slate-400">
        Please wait while we prepare your travel plan...
      </p>
    </div>
  );
}

export default Loading;

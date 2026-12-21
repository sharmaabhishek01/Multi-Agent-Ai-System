import { useEffect, useState } from "react";
import { Plane, Train, BedDouble, Sparkles } from "lucide-react";

const STEPS = [
  "Searching the best flights...",
  "Checking train options...",
  "Finding hotels for your stay...",
  "Building your personalized itinerary...",
  "Almost there, putting it all together...",
];

/* Icons shown one after another in the centre circle */
const ICONS = [Plane, Train, BedDouble];

function Loading() {
  const [stepIndex, setStepIndex] = useState(0);
  const [iconIndex, setIconIndex] = useState(0);

  /* Rotate the status message so the wait feels active */
  useEffect(() => {
    const timer = setInterval(() => {
      setStepIndex((i) => (i < STEPS.length - 1 ? i + 1 : i));
    }, 4000);

    return () => clearInterval(timer);
  }, []);

  /* Switch between the flight, train and hotel icons */
  useEffect(() => {
    const timer = setInterval(() => {
      setIconIndex((i) => (i + 1) % ICONS.length);
    }, 1600);

    return () => clearInterval(timer);
  }, []);

  /* Lock background scrolling while the full-page loader is visible */
  useEffect(() => {
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = original;
    };
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white/95 px-6 text-center backdrop-blur-sm"
    >
      {/* Animated icon */}
      <div className="relative mb-10">
        <span className="absolute inset-0 animate-ping rounded-full bg-green-200 opacity-60" />

        <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-green-50 ring-8 ring-green-100">
          {ICONS.map((Icon, index) => (
            <div
              key={index}
              className={`absolute inset-0 flex items-center justify-center transition-all duration-500 ${
                index === iconIndex
                  ? "scale-100 opacity-100"
                  : "scale-75 opacity-0"
              }`}
            >
              <Icon className="h-10 w-10 text-green-700" />
            </div>
          ))}
        </div>

        <Sparkles className="absolute -right-4 -top-3 h-7 w-7 animate-pulse text-amber-500" />
      </div>

      <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
        Please wait
      </h2>

      <p className="mt-2 text-base font-medium text-green-700 sm:text-lg">
        Planning your journey
      </p>

      <p className="mt-4 max-w-md text-sm leading-6 text-slate-500 sm:text-base">
        Our AI travel assistant is researching flights, trains and hotels, and
        creating a personalized itinerary for you.
      </p>

      {/* Progress bar */}
      <div className="mt-8 h-1.5 w-56 overflow-hidden rounded-full bg-slate-100 sm:w-72">
        <div className="h-full w-1/2 animate-pulse rounded-full bg-green-600" />
      </div>

      {/* Rotating status */}
      <p
        key={stepIndex}
        className="mt-4 text-sm font-medium text-slate-600"
      >
        {STEPS[stepIndex]}
      </p>

      <p className="mt-2 text-xs text-slate-400">
        This can take up to a minute. Please don&apos;t close or refresh this
        page.
      </p>
    </div>
  );
}

export default Loading;

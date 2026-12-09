
import {
  Plane,
  Hotel,
  CalendarDays,
  Sparkles,
  Bot,
  Clock,
  CheckCircle2,
} from "lucide-react";

function SingleResult({ title, icon: Icon, children, color }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

      <div className="flex items-center gap-3 border-b border-slate-100 p-5">

        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${color}`}>
          <Icon size={22} />
        </div>

        <div>
          <h3 className="font-bold text-slate-900">{title}</h3>
          <p className="text-xs text-slate-400">AI Agent Output</p>
        </div>

        <div className="ml-auto">
          <CheckCircle2 size={19} className="text-emerald-500" />
        </div>

      </div>

      <div className="whitespace-pre-wrap break-words p-5 text-sm leading-7 text-slate-600">
        {children}
      </div>

    </div>
  );
}

function formatResult(value) {
  if (value === null || value === undefined || value === "") {
    return "No information was returned by this agent.";
  }

  if (typeof value === "string") {
    return value;
  }

  return JSON.stringify(value, null, 2);
}

function ResultCard({ result }) {
  if (!result) return null;

  return (
    <section id="results" className="bg-slate-50 px-6 py-20">

      <div className="mx-auto max-w-7xl">

        {/* Heading */}
        <div className="mb-12 text-center">

          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-700">
            <Sparkles size={16} />
            Travel Plan Generated
          </span>

          <h2 className="mt-5 text-3xl font-bold text-slate-900 sm:text-4xl">
            Your Travel Dashboard
          </h2>

          <p className="mt-3 text-slate-500">
            Your AI agents have completed their analysis.
            Here's your personalized travel plan.
          </p>

        </div>

        {/* Agent Results */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

          <SingleResult
            title="Flight Search Results"
            icon={Plane}
            color="bg-blue-100 text-blue-600"
          >
            {formatResult(result.flight_result)}
          </SingleResult>

          <SingleResult
            title="Hotel Search Results"
            icon={Hotel}
            color="bg-purple-100 text-purple-600"
          >
            {formatResult(result.hotel_result)}
          </SingleResult>

          <SingleResult
            title="Personalized Itinerary"
            icon={CalendarDays}
            color="bg-orange-100 text-orange-600"
          >
            {formatResult(result.itinerary)}
          </SingleResult>

          <SingleResult
            title="Final AI Recommendation"
            icon={Bot}
            color="bg-emerald-100 text-emerald-600"
          >
            {formatResult(result.answer)}
          </SingleResult>

        </div>

        {/* Execution Information */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-6 rounded-2xl border border-slate-200 bg-white p-5">

          <div className="flex items-center gap-2 text-sm text-slate-600">
            <CheckCircle2 size={18} className="text-emerald-500" />
            All agent stages completed
          </div>

          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Clock size={18} className="text-blue-500" />
            Agent executions: {result.llm_calls ?? "N/A"}
          </div>

        </div>

      </div>

    </section>
  );
}

export default ResultCard;

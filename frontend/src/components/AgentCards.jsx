
import {
  Plane,
  Hotel,
  CalendarDays,
  BrainCircuit,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

const agents = [
  {
    id: 1,
    title: "Flight Agent",
    subtitle: "Flight Discovery",
    description:
      "Searches for available flights and gathers relevant travel options based on your destination.",
    icon: Plane,
    color: "blue",
    status: "Ready",
  },
  {
    id: 2,
    title: "Hotel Agent",
    subtitle: "Hotel Discovery",
    description:
      "Finds suitable hotels and accommodation options according to your travel requirements.",
    icon: Hotel,
    color: "purple",
    status: "Ready",
  },
  {
    id: 3,
    title: "Itinerary Agent",
    subtitle: "Trip Planning",
    description:
      "Creates a personalized travel itinerary using your flight and hotel information.",
    icon: CalendarDays,
    color: "orange",
    status: "Ready",
  },
  {
    id: 4,
    title: "Final Agent",
    subtitle: "Travel Recommendation",
    description:
      "Combines all agent outputs into one comprehensive travel recommendation.",
    icon: BrainCircuit,
    color: "emerald",
    status: "Ready",
  },
];

const colorStyles = {
  blue: {
    icon: "bg-blue-100 text-blue-600",
    hover: "hover:border-blue-300",
    line: "bg-blue-500",
  },
  purple: {
    icon: "bg-purple-100 text-purple-600",
    hover: "hover:border-purple-300",
    line: "bg-purple-500",
  },
  orange: {
    icon: "bg-orange-100 text-orange-600",
    hover: "hover:border-orange-300",
    line: "bg-orange-500",
  },
  emerald: {
    icon: "bg-emerald-100 text-emerald-600",
    hover: "hover:border-emerald-300",
    line: "bg-emerald-500",
  },
};

function AgentCards() {
  return (
    <section id="agents" className="bg-slate-50 px-6 py-20">

      <div className="mx-auto max-w-7xl">

        {/* Section Heading */}
        <div className="mb-14 text-center">

          <span className="inline-block rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
            Intelligent Multi-Agent Architecture
          </span>

          <h2 className="mt-5 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Meet Your AI Travel Agents
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-slate-500">
            Four specialized AI agents collaborate to transform your
            travel requirements into a complete travel plan.
          </p>

        </div>

        {/* Agent Cards */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">

          {agents.map((agent) => {
            const Icon = agent.icon;
            const styles = colorStyles[agent.color];

            return (
              <div
                key={agent.id}
                className={`group relative rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl ${styles.hover}`}
              >

                {/* Agent Number */}
                <div className="absolute right-6 top-6 text-sm font-bold text-slate-300">
                  0{agent.id}
                </div>

                {/* Icon */}
                <div
                  className={`mb-6 flex h-14 w-14 items-center justify-center rounded-2xl ${styles.icon}`}
                >
                  <Icon size={28} />
                </div>

                {/* Agent Details */}
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {agent.subtitle}
                </p>

                <h3 className="text-xl font-bold text-slate-900">
                  {agent.title}
                </h3>

                <p className="mt-4 min-h-24 text-sm leading-7 text-slate-500">
                  {agent.description}
                </p>

                {/* Status */}
                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">

                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-emerald-500" />
                    <span className="text-sm font-medium text-slate-600">
                      {agent.status}
                    </span>
                  </div>

                  <ArrowRight
                    size={18}
                    className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-blue-600"
                  />

                </div>

              </div>
            );
          })}

        </div>

        {/* Workflow Information */}
        <div className="mt-12 rounded-2xl border border-blue-100 bg-blue-50/70 p-6 text-center">
          <p className="font-semibold text-blue-900">
            <span className="text-blue-600">Flight Agent</span>
            {" → "}
            <span className="text-purple-600">Hotel Agent</span>
            {" → "}
            <span className="text-orange-600">Itinerary Agent</span>
            {" → "}
            <span className="text-emerald-600">Final Agent</span>
          </p>

          <p className="mt-2 text-sm text-blue-700/70">
            Sequential agent execution powered by LangGraph
          </p>
        </div>

      </div>

    </section>
  );
}

export default AgentCards;

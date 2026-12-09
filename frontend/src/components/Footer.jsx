
import { Plane, Sparkles } from "lucide-react";

function Footer() {
  return (
    <footer className="bg-slate-950 px-6 py-12 text-white">

      <div className="mx-auto max-w-7xl">

        <div className="flex flex-col justify-between gap-8 border-b border-slate-800 pb-10 md:flex-row">

          {/* Logo */}
          <div className="max-w-sm">

            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600">
                <Plane size={23} />
              </div>

              <h2 className="text-2xl font-bold">
                Travel<span className="text-blue-400">AI</span>
              </h2>
            </div>

            <p className="mt-5 text-sm leading-7 text-slate-400">
              Your intelligent travel companion. Discover destinations,
              explore flights, find hotels, and create personalized
              journeys using multi-agent artificial intelligence.
            </p>

          </div>

          {/* Technology */}
          <div>
            <h3 className="mb-4 font-semibold">Powered By</h3>

            <div className="space-y-3 text-sm text-slate-400">
              <p>React.js & Tailwind CSS</p>
              <p>Python & FastAPI</p>
              <p>LangGraph & LangChain</p>
              <p>Groq LLM</p>
              <p>PostgreSQL</p>
            </div>
          </div>

          {/* Project Info */}
          <div>
            <h3 className="mb-4 font-semibold">Our Mission</h3>

            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Sparkles size={16} className="text-blue-400" />
              Intelligent Travel Planning
            </div>

            <p className="mt-4 max-w-xs text-sm leading-7 text-slate-400">
              Making travel planning smarter, simpler, and more personalized.
            </p>
          </div>

        </div>

        {/* Bottom */}
        <div className="flex flex-col justify-between gap-4 pt-7 text-sm text-slate-500 sm:flex-row">

          <p>
            © {new Date().getFullYear()} TravelAI. All rights reserved.
          </p>

          <p>
            Built with AI and innovation.
          </p>

        </div>

      </div>

    </footer>
  );
}

export default Footer;

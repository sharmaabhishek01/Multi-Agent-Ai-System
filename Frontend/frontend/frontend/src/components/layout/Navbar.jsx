import { Link, NavLink } from "react-router-dom";
import { useTrips } from "@/context/TripsContext";
import Logo from "./Logo";
import ApiStatus from "./ApiStatus";
import ThemeToggle from "./ThemeToggle";

const linkClass = ({ isActive }) =>
  `rounded-lg px-3 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors ${
    isActive ? "bg-surface-2 text-ink" : "text-ink-2 hover:text-ink"
  }`;

export default function Navbar() {
  const { trips } = useTrips();

  return (
    <header className="no-print sticky top-0 z-30 border-b border-line bg-bg/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <div className="flex items-center gap-3 sm:gap-8">
          <Link to="/" className="flex items-center gap-2.5" aria-label="TravelAI home">
            <Logo />
            <span className="hidden font-display text-xl font-bold tracking-tight text-ink sm:inline">TravelAI</span>
          </Link>

          <nav aria-label="Main" className="flex items-center gap-1">
            <NavLink to="/" end className={linkClass}>
              Plan a trip
            </NavLink>
            <NavLink to="/trips" className={linkClass}>
              My trips
              {trips.length > 0 && (
                <span className="ml-1.5 rounded-full bg-brand-soft px-1.5 py-0.5 text-xs font-bold text-brand">
                  {trips.length}
                </span>
              )}
            </NavLink>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <ApiStatus />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

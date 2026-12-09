
import { Plane, Menu, X, Compass } from "lucide-react";
import { useState } from "react";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/90 backdrop-blur-lg">

      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
            <Plane size={22} />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Travel<span className="text-blue-600">AI</span>
            </h1>
            <p className="text-xs text-slate-500">
              Smart Travel Planner
            </p>
          </div>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 md:flex">
          <a href="#home" className="font-medium text-blue-600">
            Home
          </a>

          <a href="#agents" className="font-medium text-slate-600 hover:text-blue-600">
            AI Agents
          </a>

          <a href="#planner" className="font-medium text-slate-600 hover:text-blue-600">
            Plan Trip
          </a>

          <a href="#results" className="font-medium text-slate-600 hover:text-blue-600">
            My Trips
          </a>
        </div>

        {/* Status */}
        <div className="hidden items-center gap-2 rounded-full bg-green-50 px-4 py-2 md:flex">
          <span className="h-2 w-2 animate-pulse rounded-full bg-green-500"></span>
          <span className="text-sm font-medium text-green-700">
            AI Online
          </span>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 md:hidden"
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

      </div>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="border-t border-slate-200 bg-white px-6 py-4 md:hidden">
          <div className="flex flex-col gap-4">
            <a onClick={() => setMenuOpen(false)} href="#home">Home</a>
            <a onClick={() => setMenuOpen(false)} href="#agents">AI Agents</a>
            <a onClick={() => setMenuOpen(false)} href="#planner">Plan Trip</a>
            <a onClick={() => setMenuOpen(false)} href="#results">My Trips</a>
          </div>
        </div>
      )}

    </nav>
  );
}

export default Navbar;

# TravelAI frontend

React 19 + Vite + Tailwind CSS v4 frontend for the LangGraph multi-agent travel planner.
It talks to the FastAPI backend in the project root (`api.py`).

## Run

```bash
# 1. backend (from the project root, venv activated)
uvicorn api:app --reload --port 8000

# 2. frontend (from /frontend)
npm install
npm run dev
```

If the backend is not on `http://127.0.0.1:8000`, copy `.env.example` to `.env` and set `VITE_API_URL`.

## Scripts

| Command           | What it does                  |
| ----------------- | ----------------------------- |
| `npm run dev`     | Dev server with hot reload    |
| `npm run build`   | Production build to `dist/`   |
| `npm run preview` | Serve the production build    |
| `npm run lint`    | Lint with oxlint              |

## Structure

```
src/
  main.jsx, App.jsx        entry point + routes (/, /trips, /trip/:id)
  index.css                design tokens (light/dark), prose + print styles
  api/                     axios client and the /plan-travel + health calls
  config/agents.js         the 4 pipeline stages, example prompts, trip styles
  context/                 saved trips (localStorage) and theme
  hooks/                   usePlanner, useElapsed, useApiStatus, useActiveSection
  lib/                     parsers (flight/hotel text -> data), query builder, export
  components/
    ui/                    Button, Markdown, EmptyState
    layout/                Navbar, Footer, AppLayout, ApiStatus, ThemeToggle, Logo
    RouteLine.jsx          the transit-line component used for progress + navigation
  features/
    planner/               Composer, TripDetails, RunningPanel, RecentTrips
    trip/                  TripHeader and the Plan / Flights / Hotels / Itinerary sections
  pages/                   HomePage, TripPage, TripsPage, NotFoundPage
```

## Notes

- **Progress is estimated.** `/plan-travel` is one blocking request, so the live stops on the route
  line advance on a timer (`startsAt` in `config/agents.js`), not from real backend events. Real
  progress would need the backend to stream (SSE) each agent's completion.
- **Trips are stored in the browser** (localStorage, newest 25). The backend has no endpoint to list
  past trips.
- Every plan uses a fresh `thread_id`.

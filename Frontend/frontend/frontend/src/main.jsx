import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "./index.css";
import App from "./App";
import ErrorBoundary from "@/components/ErrorBoundary";
import { ThemeProvider } from "@/context/ThemeContext";
import { TripsProvider } from "@/context/TripsContext";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ErrorBoundary>
      <ThemeProvider>
        <TripsProvider>
          <App />
        </TripsProvider>
      </ThemeProvider>
    </ErrorBoundary>
  </StrictMode>
);

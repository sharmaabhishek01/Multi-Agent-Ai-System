import { RouterProvider, createBrowserRouter } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import HomePage from "@/pages/HomePage";
import TripsPage from "@/pages/TripsPage";
import NotFoundPage from "@/pages/NotFoundPage";

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: "/", element: <HomePage /> },
      { path: "/trips", element: <TripsPage /> },
      { path: "/trip/:id", lazy: async () => ({ Component: (await import("@/pages/TripPage")).default }) },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}

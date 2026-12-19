
import { Fragment, useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from "react-leaflet";
import L from "leaflet";

import "leaflet/dist/leaflet.css";

const DEFAULT_POSITION = [20.5937, 78.9629];

const geocodeCache = new Map();

const ROUTE_COLORS = [
  "#16a34a",
  "#2563eb",
  "#9333ea",
  "#ea580c",
  "#0891b2",
  "#db2777",
  "#65a30d",
  "#ca8a04",
  "#4f46e5",
  "#0f766e",
];

// Main destination marker
const destinationIcon = L.icon({
  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

// Tourist attraction marker
const attractionIcon = L.divIcon({
  className: "",
  html: `
    <div style="
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #16a34a;
      color: white;
      border: 3px solid white;
      border-radius: 50%;
      font-size: 17px;
      font-weight: bold;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
    ">★</div>
  `,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

// Numbered itinerary marker
const createNumberedIcon = (number, color) =>
  L.divIcon({
    className: "",
    html: `
      <div style="
        width: 30px;
        height: 30px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: ${color};
        color: white;
        border: 3px solid white;
        border-radius: 50%;
        font-size: 12px;
        font-weight: bold;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      ">${number}</div>
    `,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });

// Extract locations from the day-wise Markdown itinerary table.
function extractItineraryPlaces(itinerary) {
  if (!itinerary || typeof itinerary !== "string") return [];

  const lines = itinerary.split("\n");
  const places = [];
  const seen = new Set();

  const excludedTerms = [
    "scooter rental",
    "water sports",
    "water-sports",
    "parasailing",
    "banana boat",
    "dolphin watch",
    "dolphin-watch",
    "scuba diving",
    "snorkelling",
    "snorkeling",
    "yoga session",
    "relaxed day",
    "sleep-in",
    "christmas eve",
    "christmas day",
    "departure",
    "arrival",
    "breakfast",
    "lunch",
    "dinner",
    "free time",
    "hotel transfer",
    "airport transfer",
  ];

  for (const line of lines) {
    if (!line.trim().startsWith("|")) continue;

    const cells = line.split("|").map((cell) => cell.trim());

    if (cells.length < 3) continue;

    const dayLabel = cells[1]
      .replace(/\*\*/g, "")
      .replace(/^#+\s*/, "")
      .trim();

    const isDayRow =
      /^(day\s*\d+|\d{1,2}\s+[a-z]{3,9}|arrival|departure)/i.test(
        dayLabel
      );

    if (!isDayRow) continue;

    for (const cell of cells.slice(2)) {
      const matches = cell.matchAll(/\*\*(.*?)\*\*/g);

      for (const match of matches) {
        const name = match[1]
          .replace(/\[|\]/g, "")
          .trim();

        const normalized = name.toLowerCase();

        if (
          name.length < 3 ||
          name.length > 60 ||
          excludedTerms.some((term) => normalized.includes(term)) ||
          seen.has(normalized)
        ) {
          continue;
        }

        seen.add(normalized);

        places.push({
          name,
          day: dayLabel,
        });
      }
    }
  }

  return places.slice(0, 15);
}

// Group itinerary locations by day.
function groupStopsByDay(routeStops) {
  const groups = new Map();

  routeStops.forEach((stop) => {
    if (!groups.has(stop.day)) {
      groups.set(stop.day, {
        day: stop.day,
        stops: [],
      });
    }

    groups.get(stop.day).stops.push(stop);
  });

  return Array.from(groups.values());
}

// Small delay between public API requests.
const wait = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

// Find coordinates for an itinerary location.
async function geocodePlace(name, destination, signal) {
  const cacheKey = `${name}, ${destination}`.toLowerCase();

  if (geocodeCache.has(cacheKey)) {
    return geocodeCache.get(cacheKey);
  }

  const query = `${name}, ${destination}`;

  const response = await fetch(
    "https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=" +
      encodeURIComponent(query),
    {
      signal,
      headers: {
        Accept: "application/json",
      },
    }
  );

  if (!response.ok) {
    throw new Error("Unable to locate itinerary places.");
  }

  const data = await response.json();

  if (!data.length) return null;

  const result = {
    name,
    lat: Number(data[0].lat),
    lon: Number(data[0].lon),
  };

  geocodeCache.set(cacheKey, result);

  return result;
}

// Get real road route from OSRM.
async function getRoadRoute(stops, signal) {
  if (stops.length < 2) return null;

  // OSRM expects longitude,latitude.
  const coordinates = stops
    .map((stop) => `${stop.lon},${stop.lat}`)
    .join(";");

  const url =
    `https://router.project-osrm.org/route/v1/driving/${coordinates}` +
    "?overview=full&geometries=geojson&steps=false";

  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error("Road routing service is unavailable.");
  }

  const data = await response.json();

  if (
    data.code !== "Ok" ||
    !data.routes ||
    !data.routes.length
  ) {
    throw new Error("No road route was found.");
  }

  const route = data.routes[0];

  // Convert GeoJSON [longitude, latitude]
  // into Leaflet [latitude, longitude].
  const roadCoordinates = route.geometry.coordinates.map(
    ([longitude, latitude]) => [latitude, longitude]
  );

  return {
    coordinates: roadCoordinates,
    distanceKm: route.distance / 1000,
    durationMinutes: route.duration / 60,
    isRoadRoute: true,
  };
}

// Automatically adjust map to show all route locations.
function MapUpdater({ position, routeStops }) {
  const map = useMap();

  useEffect(() => {
    if (routeStops.length > 1) {
      const bounds = L.latLngBounds(
        routeStops.map((stop) => [stop.lat, stop.lon])
      );

      map.fitBounds(bounds, {
        padding: [40, 40],
        maxZoom: 12,
        animate: true,
      });
    } else {
      map.setView(position, 11, {
        animate: true,
      });
    }
  }, [map, position, routeStops]);

  return null;
}

// Hide attractions that are already included in the itinerary.
function getUniqueAttractions(attractions, routeStops) {
  const itineraryPlaces = new Set(
    routeStops.map((stop) => stop.name.trim().toLowerCase())
  );

  return attractions.filter(
    (attraction) =>
      !itineraryPlaces.has(attraction.name.trim().toLowerCase())
  );
}

function TravelMap({ destination, itinerary }) {
  const [position, setPosition] = useState(DEFAULT_POSITION);

  const [hasLocatedDestination, setHasLocatedDestination] =
    useState(false);

  const [attractions, setAttractions] = useState([]);
  const [routeStops, setRouteStops] = useState([]);
  const [roadRoutes, setRoadRoutes] = useState([]);

  const [locationLoading, setLocationLoading] = useState(false);
  const [attractionsLoading, setAttractionsLoading] = useState(false);
  const [routeLoading, setRouteLoading] = useState(false);
  const [roadRouteLoading, setRoadRouteLoading] = useState(false);

  const [error, setError] = useState("");
  const [attractionError, setAttractionError] = useState("");
  const [routeError, setRouteError] = useState("");
  const [roadRouteError, setRoadRouteError] = useState("");

  const dayGroups = groupStopsByDay(routeStops);

  const uniqueAttractions = getUniqueAttractions(
    attractions,
    routeStops
  );

  // Find destination coordinates.
  useEffect(() => {
    if (!destination?.trim()) return;

    const controller = new AbortController();

    const findDestination = async () => {
      try {
        setLocationLoading(true);
        setHasLocatedDestination(false);
        setAttractions([]);
        setRouteStops([]);
        setRoadRoutes([]);

        setError("");
        setAttractionError("");
        setRouteError("");
        setRoadRouteError("");

        const url =
          "https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=" +
          encodeURIComponent(destination);

        const response = await fetch(url, {
          signal: controller.signal,
          headers: {
            Accept: "application/json",
          },
        });

        if (!response.ok) {
          throw new Error("Unable to find this destination.");
        }

        const data = await response.json();

        if (!data.length) {
          throw new Error("No map location found for this destination.");
        }

        const coordinates = [
          Number(data[0].lat),
          Number(data[0].lon),
        ];

        setPosition(coordinates);
        setHasLocatedDestination(true);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Map location error:", err);
          setError(err.message || "Unable to load destination.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLocationLoading(false);
        }
      }
    };

    findDestination();

    return () => controller.abort();
  }, [destination]);

  // Find nearby tourist attractions.
  useEffect(() => {
    if (!hasLocatedDestination) return;

    const controller = new AbortController();

    const findAttractions = async () => {
      try {
        setAttractionsLoading(true);
        setAttractionError("");
        setAttractions([]);

        const [lat, lon] = position;

        const query = `
          [out:json][timeout:25];
          (
            node(around:10000,${lat},${lon})["tourism"~"attraction|museum|viewpoint|zoo|theme_park"];
            way(around:10000,${lat},${lon})["tourism"~"attraction|museum|viewpoint|zoo|theme_park"];
            relation(around:10000,${lat},${lon})["tourism"~"attraction|museum|viewpoint|zoo|theme_park"];

            node(around:10000,${lat},${lon})["historic"~"monument|castle|fort|memorial|archaeological_site"];
            way(around:10000,${lat},${lon})["historic"~"monument|castle|fort|memorial|archaeological_site"];
            relation(around:10000,${lat},${lon})["historic"~"monument|castle|fort|memorial|archaeological_site"];

            node(around:10000,${lat},${lon})["natural"="beach"];
            way(around:10000,${lat},${lon})["natural"="beach"];
          );
          out center tags;
        `;

        const response = await fetch(
          "https://overpass-api.de/api/interpreter",
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/x-www-form-urlencoded;charset=UTF-8",
            },
            body: new URLSearchParams({ data: query }),
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error("Unable to retrieve nearby attractions.");
        }

        const data = await response.json();

        const results = (data.elements || [])
          .map((item) => {
            const lat = item.lat ?? item.center?.lat;
            const lon = item.lon ?? item.center?.lon;

            if (
              typeof lat !== "number" ||
              typeof lon !== "number"
            ) {
              return null;
            }

            const tags = item.tags || {};

            return {
              id: `${item.type}-${item.id}`,
              name:
                tags.name ||
                tags["name:en"] ||
                "Unnamed attraction",
              category:
                tags.tourism ||
                tags.historic ||
                tags.natural ||
                "Tourist attraction",
              lat,
              lon,
            };
          })
          .filter(Boolean)
          .filter(
            (item, index, array) =>
              array.findIndex(
                (other) =>
                  other.name === item.name &&
                  other.lat === item.lat &&
                  other.lon === item.lon
              ) === index
          )
          .slice(0, 30);

        setAttractions(results);

        if (results.length === 0) {
          setAttractionError(
            "No nearby attractions were found for this destination."
          );
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Attraction search error:", err);
          setAttractionError(
            "Unable to load nearby attractions. Please try again later."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setAttractionsLoading(false);
        }
      }
    };

    findAttractions();

    return () => controller.abort();
  }, [position, hasLocatedDestination]);

  // Extract and geocode itinerary locations.
  useEffect(() => {
    if (!hasLocatedDestination || !destination || !itinerary) {
      setRouteStops([]);
      return;
    }

    const controller = new AbortController();

    const loadItineraryRoute = async () => {
      try {
        setRouteLoading(true);
        setRouteError("");
        setRouteStops([]);
        setRoadRoutes([]);

        const places = extractItineraryPlaces(itinerary);

        if (places.length === 0) {
          setRouteError(
            "No day-wise place names were detected in the itinerary table."
          );
          return;
        }

        const locatedPlaces = [];

        for (let index = 0; index < places.length; index++) {
          if (controller.signal.aborted) return;

          // Respect public Nominatim's request-rate guidance.
          if (index > 0) {
            await wait(1100);
          }

          const place = places[index];

          try {
            const result = await geocodePlace(
              place.name,
              destination,
              controller.signal
            );

            if (result) {
              locatedPlaces.push({
                ...result,
                day: place.day,
              });
            }
          } catch (err) {
            if (err.name === "AbortError") return;

            console.warn(
              `Could not locate ${place.name}:`,
              err
            );
          }
        }

        if (!controller.signal.aborted) {
          setRouteStops(locatedPlaces);

          if (locatedPlaces.length === 0) {
            setRouteError(
              "Could not find coordinates for the itinerary locations."
            );
          }
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Itinerary route error:", err);
          setRouteError("Unable to generate the itinerary route.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setRouteLoading(false);
        }
      }
    };

    loadItineraryRoute();

    return () => controller.abort();
  }, [itinerary, destination, hasLocatedDestination]);

  // Calculate real road routes separately for each day.
  useEffect(() => {
    if (routeStops.length === 0) {
      setRoadRoutes([]);
      setRoadRouteLoading(false);
      return;
    }

    const controller = new AbortController();

    const calculateRoadRoutes = async () => {
      try {
        setRoadRouteLoading(true);
        setRoadRouteError("");
        setRoadRoutes([]);

        const groups = groupStopsByDay(routeStops);
        const calculatedRoutes = [];

        let fallbackUsed = false;

        for (let index = 0; index < groups.length; index++) {
          if (controller.signal.aborted) return;

          const group = groups[index];

          const fallbackCoordinates = group.stops.map((stop) => [
            stop.lat,
            stop.lon,
          ]);

          // A single stop does not need a road route.
          if (group.stops.length < 2) {
            calculatedRoutes.push({
              day: group.day,
              coordinates: fallbackCoordinates,
              distanceKm: null,
              durationMinutes: null,
              isRoadRoute: false,
            });

            continue;
          }

          // Keep a small delay between OSRM requests.
          if (index > 0) {
            await wait(1100);
          }

          try {
            const result = await getRoadRoute(
              group.stops,
              controller.signal
            );

            calculatedRoutes.push({
              day: group.day,
              ...result,
            });
          } catch (err) {
            if (err.name === "AbortError") return;

            console.warn(
              `OSRM route unavailable for ${group.day}:`,
              err
            );

            fallbackUsed = true;

            // Keep the map usable if OSRM fails.
            calculatedRoutes.push({
              day: group.day,
              coordinates: fallbackCoordinates,
              distanceKm: null,
              durationMinutes: null,
              isRoadRoute: false,
            });
          }
        }

        if (!controller.signal.aborted) {
          setRoadRoutes(calculatedRoutes);

          if (fallbackUsed) {
            setRoadRouteError(
              "Some road routes could not be calculated. Straight-line connections are shown for those days."
            );
          }
        }
      } finally {
        if (!controller.signal.aborted) {
          setRoadRouteLoading(false);
        }
      }
    };

    calculateRoadRoutes();

    return () => controller.abort();
  }, [routeStops]);

  const roadDistance = roadRoutes.reduce(
    (total, route) =>
      total + (route.distanceKm || 0),
    0
  );

  const drivingDuration = roadRoutes.reduce(
    (total, route) =>
      total + (route.durationMinutes || 0),
    0
  );

  const roadRouteCount = roadRoutes.filter(
    (route) => route.isRoadRoute
  ).length;

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="border-b border-slate-100 p-5 sm:px-7">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-green-100 p-2.5">
            <span className="text-xl">📍</span>
          </div>

          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Explore Your Destination
            </h3>

            <p className="text-sm text-slate-500">
              Explore attractions and your AI-generated day-wise road routes.
            </p>
          </div>
        </div>

        {locationLoading && (
          <p className="mt-3 text-sm text-green-700">
            Finding your destination...
          </p>
        )}

        {error && (
          <p className="mt-3 text-sm text-red-600">
            {error}
          </p>
        )}

        {attractionsLoading && (
          <p className="mt-2 text-sm text-green-700">
            Discovering nearby attractions...
          </p>
        )}

        {attractionError && (
          <p className="mt-2 text-sm text-amber-700">
            {attractionError}
          </p>
        )}

        {routeLoading && (
          <p className="mt-2 text-sm text-green-700">
            Finding places from your itinerary. This may take a little time...
          </p>
        )}

        {routeError && (
          <p className="mt-2 text-sm text-amber-700">
            {routeError}
          </p>
        )}

        {roadRouteLoading && (
          <p className="mt-2 text-sm text-blue-700">
            Calculating actual road routes...
          </p>
        )}

        {roadRouteError && (
          <p className="mt-2 text-sm text-amber-700">
            {roadRouteError}
          </p>
        )}

        {!attractionsLoading && uniqueAttractions.length > 0 && (
          <p className="mt-2 text-sm font-medium text-green-700">
            {uniqueAttractions.length} nearby attractions found
          </p>
        )}

        {!routeLoading && routeStops.length > 0 && (
          <p className="mt-2 text-sm font-medium text-green-700">
            {routeStops.length} itinerary locations mapped across{" "}
            {dayGroups.length} days
          </p>
        )}
      </div>

      {/* Interactive Map */}
      <div className="relative h-[350px] w-full sm:h-[450px]">
        <MapContainer
          center={DEFAULT_POSITION}
          zoom={5}
          scrollWheelZoom={true}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapUpdater
            position={position}
            routeStops={routeStops}
          />

          {/* Main destination */}
          {hasLocatedDestination && (
            <Marker
              position={position}
              icon={destinationIcon}
            >
              <Popup>
                <div className="text-sm">
                  <strong>{destination}</strong>
                  <p>Main travel destination</p>
                </div>
              </Popup>
            </Marker>
          )}

          {/* Nearby tourist attractions */}
          {uniqueAttractions.map((attraction) => (
            <Marker
              key={attraction.id}
              position={[attraction.lat, attraction.lon]}
              icon={attractionIcon}
            >
              <Popup>
                <div className="min-w-36 text-sm">
                  <strong>{attraction.name}</strong>

                  <p className="mt-1 capitalize text-slate-500">
                    {attraction.category.replaceAll("_", " ")}
                  </p>
                </div>
              </Popup>
            </Marker>
          ))}

          {/* Day-wise road routes */}
          {roadRoutes.map((route, groupIndex) => {
            const color =
              ROUTE_COLORS[groupIndex % ROUTE_COLORS.length];

            return (
              <Fragment key={route.day}>
                {route.coordinates.length > 1 && (
                  <Polyline
                    positions={route.coordinates}
                    pathOptions={{
                      color,
                      weight: 5,
                      opacity: 0.9,
                      dashArray: route.isRoadRoute ? null : "8, 8",
                    }}
                  />
                )}
              </Fragment>
            );
          })}

          {/* Numbered itinerary markers */}
          {dayGroups.map((group, groupIndex) => {
            const color =
              ROUTE_COLORS[groupIndex % ROUTE_COLORS.length];

            return (
              <Fragment key={group.day}>
                {group.stops.map((stop, index) => (
                  <Marker
                    key={`${stop.name}-${groupIndex}-${index}`}
                    position={[stop.lat, stop.lon]}
                    icon={createNumberedIcon(index + 1, color)}
                  >
                    <Popup>
                      <div className="min-w-36 text-sm">
                        <strong>{stop.name}</strong>

                        <p
                          className="mt-1 font-medium"
                          style={{ color }}
                        >
                          {group.day}
                        </p>

                        <p className="mt-1 text-slate-500">
                          Stop {index + 1} of this day
                        </p>
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </Fragment>
            );
          })}
        </MapContainer>

        {/* Destination loading overlay */}
        {locationLoading && (
          <div className="absolute inset-0 z-[1000] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-[2px]">
            <div className="flex flex-col items-center rounded-2xl border border-white/20 bg-white/95 px-7 py-6 text-center shadow-xl">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-green-100 border-t-green-600" />
              <p className="mt-4 font-semibold text-slate-900">
                Locating your destination...
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Please wait while we load the map.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Road route summary */}
      {!roadRouteLoading && roadRoutes.length > 0 && (
        <div className="grid grid-cols-2 gap-3 border-t border-slate-100 p-5 sm:grid-cols-3">
          <div className="rounded-xl bg-green-50 p-3">
            <p className="text-xs text-green-700">
              Road distance
            </p>
            <p className="mt-1 text-lg font-bold text-green-900">
              {roadDistance > 0
                ? `${roadDistance.toFixed(1)} km`
                : "N/A"}
            </p>
          </div>

          <div className="rounded-xl bg-blue-50 p-3">
            <p className="text-xs text-blue-700">
              Estimated driving time
            </p>
            <p className="mt-1 text-lg font-bold text-blue-900">
              {drivingDuration > 0
                ? `${Math.round(drivingDuration)} min`
                : "N/A"}
            </p>
          </div>

          <div className="col-span-2 rounded-xl bg-slate-50 p-3 sm:col-span-1">
            <p className="text-xs text-slate-600">
              Road routes calculated
            </p>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {roadRouteCount} / {dayGroups.length} days
            </p>
          </div>
        </div>
      )}

      {/* Map Legend */}
      <div className="flex flex-wrap gap-5 border-t border-slate-100 px-5 py-4 text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-red-500" />
          Main Destination
        </div>

        <div className="flex items-center gap-2">
          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-green-600 text-[10px] text-white">
            ★
          </span>
          Tourist Attractions
        </div>

        {dayGroups.map((group, index) => {
          const color =
            ROUTE_COLORS[index % ROUTE_COLORS.length];

          return (
            <div
              key={group.day}
              className="flex items-center gap-2"
            >
              <span
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: color }}
              />
              {group.day}
            </div>
          );
        })}
      </div>

      <div className="border-t border-slate-100 px-5 py-3 text-xs leading-5 text-slate-400">
        Road routes are calculated using OSRM and OpenStreetMap data.
        Driving times are estimates and may differ from actual travel
        conditions. Dashed lines indicate fallback connections, not
        calculated road routes.
      </div>
    </section>
  );
}

export default TravelMap;

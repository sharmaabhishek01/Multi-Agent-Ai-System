
import os
import logging
import re
import requests

from functools import lru_cache
from dotenv import load_dotenv

load_dotenv()

log = logging.getLogger(__name__)

API_KEY = os.getenv("AVIATIONSTACK_API_KEY")

API_BASE_URL = "https://api.apilayer.net/aviationstack/v1"


# ============================================================
# 1. API CONFIGURATION
# ============================================================

if not API_KEY:
    raise RuntimeError(
        "AVIATIONSTACK_API_KEY is missing from .env file"
    )

session = requests.Session()


# ============================================================
# 2. HELPER: API REQUEST
# ============================================================

def aviationstack_request(endpoint, params=None):

    request_params = {
        "access_key": API_KEY,
        **(params or {})
    }

    try:
        response = session.get(
            f"{API_BASE_URL}/{endpoint}",
            params=request_params,
            timeout=20
        )

        response.raise_for_status()

        data = response.json()

        if "error" in data:
            raise RuntimeError(
                data["error"].get(
                    "message",
                    "Aviationstack API error"
                )
            )

        return data

    except requests.RequestException:
        log.exception("Aviationstack HTTP request failed")
        raise

    except ValueError:
        log.exception("Invalid JSON returned by Aviationstack")
        raise


# ============================================================
# 3. EXTRACT TRAVEL DETAILS
# ============================================================

def extract_travel_details(query):

    route_match = re.search(
        r"from\s+(.+?)\s+to\s+(.+?)(?:\.|\n)",
        query,
        re.IGNORECASE
    )

    date_match = re.search(
        r"Travel dates:\s*(\d{4}-\d{2}-\d{2})\s+to\s+(\d{4}-\d{2}-\d{2})",
        query,
        re.IGNORECASE
    )

    if not route_match:
        return None

    departure_city = route_match.group(1).strip()
    destination_city = route_match.group(2).strip()

    departure_date = (
        date_match.group(1) if date_match else None
    )

    return {
        "departure_city": departure_city,
        "destination_city": destination_city,
        "departure_date": departure_date
    }


# ============================================================
# 4. FIND AIRPORT IATA CODE
# ============================================================

@lru_cache(maxsize=100)
def get_airport_code(city):

    data = aviationstack_request(
        "airports",
        {
            "search": city,
            "limit": 20
        }
    )

    airports = data.get("data", [])

    if not airports:
        return None

    city_normalized = city.strip().lower()

    # Prefer airports whose city name exactly matches.
    exact_matches = [
        airport for airport in airports
        if (
            airport.get("city_name", "").strip().lower()
            == city_normalized
            and airport.get("iata_code")
        )
    ]

    if exact_matches:
        return exact_matches[0]["iata_code"]

    # Otherwise, use an airport-name match.
    name_matches = [
        airport for airport in airports
        if (
            city_normalized in
            airport.get("airport_name", "").lower()
            and airport.get("iata_code")
        )
    ]

    if name_matches:
        return name_matches[0]["iata_code"]

    # Avoid selecting an arbitrary airport.
    return None


# ============================================================
# 5. SEARCH REAL-TIME FLIGHTS
# ============================================================

def search_flights(query):

    details = extract_travel_details(query)

    if not details:
        return (
            "Unable to identify departure city and destination "
            "from the travel request."
        )

    departure_city = details["departure_city"]
    destination_city = details["destination_city"]
    departure_date = details["departure_date"]

    try:

        # Resolve airport codes.
        departure_code = get_airport_code(departure_city)

        destination_code = get_airport_code(destination_city)

        if not departure_code:
            return (
                f"Could not identify an airport for "
                f"{departure_city}. Please check the city name."
            )

        if not destination_code:
            return (
                f"Could not identify an airport for "
                f"{destination_city}. Please check the city name."
            )

        # Search only real-time flights on the requested route.
        data = aviationstack_request(
            "flights",
            {
                "dep_iata": departure_code,
                "arr_iata": destination_code,
                "limit": 10
            }
        )

        flights = data.get("data", [])

        if not flights:

            return (
                f"No matching real-time flight records were found "
                f"for {departure_city} ({departure_code}) to "
                f"{destination_city} ({destination_code}).\n\n"
                "Note: Future flight schedules and ticket prices "
                "are not available through the Aviationstack "
                "Free Plan."
            )

        results = []

        for flight in flights:

            departure = flight.get("departure") or {}
            arrival = flight.get("arrival") or {}
            airline = flight.get("airline") or {}
            flight_info = flight.get("flight") or {}

            actual_departure = departure.get(
                "iata"
            )

            actual_arrival = arrival.get(
                "iata"
            )

            # Validate the returned route.
            if (
                actual_departure != departure_code
                or actual_arrival != destination_code
            ):
                continue

            results.append({
                "airline": airline.get("name", "Unknown"),
                "flight_number": flight_info.get(
                    "iata", "Unknown"
                ),
                "departure_airport": departure.get(
                    "airport", departure_city
                ),
                "departure_iata": actual_departure,
                "arrival_airport": arrival.get(
                    "airport", destination_city
                ),
                "arrival_iata": actual_arrival,
                "departure_time": departure.get(
                    "scheduled", "Not available"
                ),
                "arrival_time": arrival.get(
                    "scheduled", "Not available"
                ),
                "status": flight.get(
                    "flight_status", "Unknown"
                )
            })

        if not results:
            return (
                "Aviationstack returned flight records, but "
                "none passed the requested route validation."
            )

        # Preserve the text response expected by the current frontend.
        formatted_results = [
            "REAL-TIME FLIGHT INFORMATION",
            f"Route: {departure_city} to {destination_city}",
            f"Airports: {departure_code} to {destination_code}",
            "",
            "These are live flight records, not future booking options."
        ]

        for index, flight in enumerate(results, 1):

            formatted_results.append(
                f"""
Flight {index}
Airline: {flight['airline']}
Flight Number: {flight['flight_number']}
Departure: {flight['departure_airport']} ({flight['departure_iata']})
Arrival: {flight['arrival_airport']} ({flight['arrival_iata']})
Departure Time: {flight['departure_time']}
Arrival Time: {flight['arrival_time']}
Status: {flight['status']}
"""
            )

        return "\n".join(formatted_results)

    except Exception:

        log.exception("Flight search failed")

        return (
            "Flight information is temporarily unavailable. "
            "Please try again later."
        )

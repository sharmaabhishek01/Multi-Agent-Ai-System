
import os
import re
import logging
import requests

from pathlib import Path
from functools import lru_cache
from dotenv import load_dotenv

# --------------------------------------------------
# CONFIGURATION
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parents[1]
load_dotenv(BASE_DIR / ".env", override=True)

log = logging.getLogger(__name__)

API_KEY = os.getenv("AVIATIONSTACK_API_KEY")

API_BASE_URL = "https://api.apilayer.net/aviationstack/v1"

TIMEOUT = 20

session = requests.Session()

# Common Indian airport codes.
# Rishikesh uses Dehradun (Jolly Grant) airport.
AIRPORT_CODES = {
    "delhi": "DEL",
    "new delhi": "DEL",
    "mumbai": "BOM",
    "bombay": "BOM",
    "bangalore": "BLR",
    "bengaluru": "BLR",
    "chennai": "MAA",
    "kolkata": "CCU",
    "hyderabad": "HYD",
    "pune": "PNQ",
    "jaipur": "JAI",
    "lucknow": "LKO",
    "varanasi": "VNS",
    "patna": "PAT",
    "dehradun": "DED",
    "rishikesh": "DED",
    "ahmedabad": "AMD",
    "goa": "GOI",
    "kochi": "COK",
    "cochin": "COK",
    "amritsar": "ATQ",
    "chandigarh": "IXC",
    "indore": "IDR",
    "bhopal": "BHO",
    "nagpur": "NAG",
    "srinagar": "SXR",
    "guwahati": "GAU",
    "jodhpur": "JDH",
    "udaipur": "UDR",
    "surat": "STV",
    "ranchi": "IXR",
    "gaya": "GAY",
    "darbhanga": "DBR",
}


# --------------------------------------------------
# AIRPORT CODE LOOKUP
# --------------------------------------------------

@lru_cache(maxsize=100)
def get_airport_code(city):

    city = city.strip().lower()

    if city in AIRPORT_CODES:
        return AIRPORT_CODES[city]

    # Allow users to enter an IATA code directly.
    if re.fullmatch(r"[a-z]{3}", city):
        return city.upper()

    return None


# --------------------------------------------------
# EXTRACT ROUTE FROM USER QUERY
# --------------------------------------------------

def extract_travel_details(query):

    route_match = re.search(
        r"\bfrom\s+(.+?)\s+to\s+(.+?)"
        r"(?=\s+(?:for|between|during|on|starting|with|budget|travel dates)\b"
        r"|[.,;\n]|$)",
        query,
        re.IGNORECASE
    )

    if not route_match:
        return None

    departure_city = route_match.group(1).strip()
    destination_city = route_match.group(2).strip()

    return {
        "departure_city": departure_city,
        "destination_city": destination_city
    }


# --------------------------------------------------
# AVIATIONSTACK API REQUEST
# --------------------------------------------------

def aviationstack_request(endpoint, params=None):

    if not API_KEY:
        raise RuntimeError(
            "APILAYER_ACCESS_KEY is missing from the root .env file."
        )

    request_params = {
        "access_key": API_KEY,
        **(params or {})
    }

    try:
        response = session.get(
            f"{API_BASE_URL}/{endpoint}",
            params=request_params,
            timeout=TIMEOUT
        )

        if response.status_code == 401:
            raise RuntimeError(
                "Invalid Aviationstack API key. "
                "Check APILAYER_ACCESS_KEY in your root .env file."
            )

        if response.status_code == 403:
            raise RuntimeError(
                "Your Aviationstack subscription does not allow this request."
            )

        if response.status_code == 429:
            raise RuntimeError(
                "Aviationstack API request limit reached."
            )

        response.raise_for_status()

        data = response.json()

        if "error" in data:
            error = data["error"]
            raise RuntimeError(
                error.get("message", "Aviationstack API error")
            )

        return data

    except requests.Timeout:
        raise RuntimeError("Aviationstack request timed out.")

    except requests.RequestException:
        log.exception("Aviationstack network request failed")
        raise RuntimeError("Unable to connect to Aviationstack.")


# --------------------------------------------------
# SEARCH FLIGHTS
# --------------------------------------------------

def search_flights(query):

    details = extract_travel_details(query)

    if not details:
        return (
            "I could not identify the departure and destination cities. "
            "Please provide your route in this format: "
            "'from Delhi to Mumbai'."
        )

    departure_city = details["departure_city"]
    destination_city = details["destination_city"]

    departure_code = get_airport_code(departure_city)
    destination_code = get_airport_code(destination_city)

    if not departure_code:
        return (
            f"I could not identify an airport code for {departure_city}. "
            "Please provide its three-letter IATA airport code."
        )

    if not destination_code:
        return (
            f"I could not identify an airport code for {destination_city}. "
            "Please provide its three-letter IATA airport code."
        )

    try:

        data = aviationstack_request(
            "flights",
            {
                "dep_iata": departure_code,
                "arr_iata": destination_code,
                "limit": 5
            }
        )

        flights = data.get("data", [])

        if not flights:
            return (
                f"No real-time flight records were found for "
                f"{departure_city} ({departure_code}) to "
                f"{destination_city} ({destination_code}).\n\n"
                "This API returns real-time flight information, "
                "not guaranteed future booking options or ticket prices."
            )

        results = []

        for flight in flights:

            departure = flight.get("departure") or {}
            arrival = flight.get("arrival") or {}
            airline = flight.get("airline") or {}
            flight_info = flight.get("flight") or {}

            # Validate the requested route.
            if departure.get("iata") != departure_code:
                continue

            if arrival.get("iata") != destination_code:
                continue

            results.append({
                "airline": airline.get("name") or "Unknown",
                "flight_number": flight_info.get("iata") or "Unknown",
                "departure_airport": departure.get("airport") or departure_city,
                "arrival_airport": arrival.get("airport") or destination_city,
                "departure_time": departure.get("scheduled") or "Not available",
                "arrival_time": arrival.get("scheduled") or "Not available",
                "status": flight.get("flight_status") or "Unknown"
            })

        if not results:
            return (
                f"No matching live flights were found for "
                f"{departure_city} to {destination_city}."
            )

        # Format response for LangGraph and React frontend.
        output = [
            "REAL-TIME FLIGHT INFORMATION",
            f"Route: {departure_city} to {destination_city}",
            f"Airport codes: {departure_code} to {destination_code}",
            "",
            "Note: These are live flight records, not future booking options.",
            ""
        ]

        for index, flight in enumerate(results, start=1):

            output.append(
                f"Flight {index}\n"
                f"Airline: {flight['airline']}\n"
                f"Flight Number: {flight['flight_number']}\n"
                f"Departure Airport: {flight['departure_airport']}\n"
                f"Arrival Airport: {flight['arrival_airport']}\n"
                f"Departure Time: {flight['departure_time']}\n"
                f"Arrival Time: {flight['arrival_time']}\n"
                f"Status: {flight['status']}\n"
            )

        return "\n".join(output)

    except Exception as error:

        log.error("Flight search failed: %s", error)

        return (
            "Flight information is temporarily unavailable. "
            f"Reason: {error}"
        )

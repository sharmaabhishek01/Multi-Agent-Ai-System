
import os
import re
import time
import logging
from datetime import datetime

import requests
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger(__name__)

RAILCORE_BASE_URL = "https://ir.railcore.tech/v1"
REQUEST_TIMEOUT = 25

# How many candidate stations to try per city (e.g. Delhi -> NDLS, NZM, DLI...).
MAX_STATION_CANDIDATES = int(os.getenv("TRAIN_MAX_STATION_CANDIDATES", "4"))

# Upper limit of source/destination station pairs searched per request.
MAX_ROUTE_ATTEMPTS = int(os.getenv("TRAIN_MAX_ROUTE_ATTEMPTS", "8"))

# Stop after this many station pairs returned NEW trains (merged into one list).
# RailCore matches by city, so one successful pair usually returns everything.
MAX_ROUTES_WITH_TRAINS = int(os.getenv("TRAIN_MAX_ROUTES_WITH_TRAINS", "1"))

# RailCore is asked to match by city, so it can return trains that end at a
# different station of the destination city (e.g. NDLS / NZM for "Delhi").
#   false (default): keep those trains and flag them with destination_differs.
#   true: drop every train whose destination is not clearly the requested city.
STRICT_DESTINATION_CHECK = (
    os.getenv("TRAIN_STRICT_DESTINATION_CHECK", "false").lower() == "true"
)

# Overall time budget for the multi-station search, in seconds.
TRAIN_SEARCH_TIME_BUDGET = int(os.getenv("TRAIN_SEARCH_TIME_BUDGET", "60"))

# Tie-breaker only: when two stations score equally, prefer well-known hubs.
# This is NOT used to invent codes; every code still comes from live search.
MAJOR_HUB_CODES = {
    "NDLS", "NZM", "ANVT", "MAO", "CSMT", "LTT", "BCT", "MMCT",
    "HWH", "SDAH", "MAS", "SBC", "PUNE", "PNBE", "SC", "JP",
    "LKO", "CNB", "ADI", "BPL", "DBG",
}


# ============================================================
# 1. COMMON HELPERS
# ============================================================

def normalize_station_name(name: str) -> str:
    """Normalize station names for comparison."""

    name = (name or "").lower().strip()

    name = re.sub(
        r"\b(junction|railway station|railway|station|jn)\b",
        "",
        name,
    )

    return re.sub(r"[^a-z0-9]", "", name)


def destination_matches(
    actual_name: str,
    expected_name: str,
) -> bool:
    """Check whether returned destination matches requested city."""

    if not actual_name or not expected_name:
        return False

    actual = normalize_station_name(actual_name)
    expected = normalize_station_name(expected_name)

    return (
        actual == expected
        or actual.startswith(expected)
        or expected.startswith(actual)
    )


def city_in_name(station_name: str, city: str) -> bool:
    """True when the city appears inside the station name.

    Example: city "Delhi" matches "New Delhi" and "Delhi Cantt".
    """

    city_key = normalize_station_name(city)
    name_key = normalize_station_name(station_name)

    return bool(city_key) and bool(name_key) and city_key in name_key


def get_api_headers() -> dict:
    """Return RailCore authentication headers."""

    api_key = os.getenv("RAILCORE_KEY")

    if not api_key:
        raise RuntimeError(
            "RAILCORE_KEY is missing from the backend .env file."
        )

    return {
        "X-RailCore-Key": api_key,
        "Accept": "application/json",
    }


def _error_message(error, default: str) -> str:
    """Turn a RailCore `error` field (dict or string) into plain text."""

    if isinstance(error, dict):
        return str(error.get("message") or default)

    if isinstance(error, str) and error.strip():
        return error.strip()

    return default


def _extract_api_error(response):
    """Return (error_code, error_message) from a RailCore error body."""

    try:
        body = response.json()
    except ValueError:
        return None, None

    if not isinstance(body, dict):
        return None, None

    error = body.get("error")

    if isinstance(error, dict):
        return error.get("code"), error.get("message")

    if isinstance(error, str):
        return None, error

    return None, None


# ============================================================
# 2. DYNAMIC RAILWAY STATION SEARCH
# ============================================================

def search_railway_stations(
    query: str,
    limit: int = 10,
) -> dict:
    """
    Search railway stations dynamically.

    Supports station names, city names and station codes.

    RailCore endpoint:
    GET /v1/stations/search
    """

    query = (query or "").strip()

    if not query:
        return {
            "success": False,
            "message": "Please provide a station or city name.",
            "stations": [],
        }

    url = f"{RAILCORE_BASE_URL}/stations/search"

    params = {
        "q": query,
        "limit": limit,
    }

    try:
        response = requests.get(
            url,
            headers=get_api_headers(),
            params=params,
            timeout=20,
        )

        response.raise_for_status()

        result = response.json()

        if not result.get("success"):
            return {
                "success": False,
                "message": _error_message(
                    result.get("error"),
                    "Station search failed.",
                ),
                "stations": [],
            }

        data = result.get("data") or {}

        # Support common response container names.
        if isinstance(data, list):
            stations = data
        else:
            stations = (
                data.get("results")
                or data.get("stations")
                or []
            )

        return {
            "success": True,
            "query": query,
            "stations": stations,
        }

    except requests.exceptions.HTTPError:
        logger.exception("RailCore station-search HTTP error.")

        _, api_message = _extract_api_error(response)

        return {
            "success": False,
            "message": (
                api_message
                or f"Station search returned HTTP {response.status_code}."
            ),
            "stations": [],
        }

    except requests.exceptions.Timeout:
        logger.exception("Station-search request timed out.")

        return {
            "success": False,
            "message": "Station search timed out.",
            "stations": [],
        }

    except requests.exceptions.RequestException:
        logger.exception("Station-search request failed.")

        return {
            "success": False,
            "message": "Unable to connect to station search service.",
            "stations": [],
        }

    except (ValueError, TypeError, RuntimeError) as exc:
        logger.exception("Invalid station-search response.")

        return {
            "success": False,
            "message": (
                str(exc)
                if isinstance(exc, RuntimeError)
                else "Invalid response from station search service."
            ),
            "stations": [],
        }


# ============================================================
# 3. STATION FIELD HELPERS
# ============================================================

def get_station_name(station: dict) -> str:
    """Extract station name from a station record."""

    for key in (
        "station_name",
        "name",
        "display_name",
        "station",
    ):
        value = station.get(key)

        if isinstance(value, str) and value.strip():
            return value.strip()

    return ""


def get_station_code(station: dict) -> str:
    """Extract station code from a station record."""

    for key in (
        "station_code",
        "code",
        "stn_code",
        "stationCode",
    ):
        value = station.get(key)

        if isinstance(value, str) and value.strip():
            return value.strip().upper()

    return ""


def get_station_city(station: dict) -> str:
    """Extract associated city from a station record."""

    for key in (
        "city",
        "city_name",
        "district",
        "location",
    ):
        value = station.get(key)

        if isinstance(value, str) and value.strip():
            return value.strip()

    return ""


# ============================================================
# 4. STATION RANKING AND RESOLUTION
# ============================================================

def rank_station_candidates(
    query: str,
    stations: list,
) -> list:
    """
    Score and sort station records against a user's query.

    Returns every plausible station (best first), so callers can try
    several stations for one city instead of betting on a single code.
    """

    normalized_query = normalize_station_name(query)

    if not normalized_query:
        return []

    candidates = []
    seen_codes = set()

    for station in stations:

        if not isinstance(station, dict):
            continue

        code = get_station_code(station)

        if not code or code in seen_codes:
            continue

        name = get_station_name(station)
        city = get_station_city(station)

        normalized_name = normalize_station_name(name)
        normalized_city = normalize_station_name(city)
        normalized_code = normalize_station_name(code)

        score = 0

        # Exact station code match.
        if normalized_code == normalized_query:
            score = 120

        # Exact station-name match.
        elif normalized_name and normalized_name == normalized_query:
            score = 110

        # Exact city-name match.
        elif normalized_city and normalized_city == normalized_query:
            score = 100

        # Partial station-name match.
        elif normalized_name and (
            normalized_name.startswith(normalized_query)
            or normalized_query.startswith(normalized_name)
        ):
            score = 80

        # Partial city-name match.
        elif normalized_city and (
            normalized_city.startswith(normalized_query)
            or normalized_query.startswith(normalized_city)
        ):
            score = 70

        # Station name or city containing the query.
        elif (
            (normalized_name and normalized_query in normalized_name)
            or (normalized_city and normalized_query in normalized_city)
        ):
            score = 50

        if score == 0:
            continue

        # Use provider confidence only when available.
        try:
            confidence = float(station.get("confidence") or 0)
        except (ValueError, TypeError):
            confidence = 0

        seen_codes.add(code)

        candidates.append({
            "code": code,
            "name": name,
            "city": city,
            "score": score,
            "confidence": confidence,
            "station": station,
        })

    # Highest relevance first, then provider confidence, then major hubs.
    candidates.sort(
        key=lambda item: (
            item["score"],
            item["confidence"],
            item["code"] in MAJOR_HUB_CODES,
        ),
        reverse=True,
    )

    return candidates


def resolve_station_code(
    query: str,
    limit: int = 10,
) -> dict:
    """
    Resolve a user-provided city/station/code to ONE railway code.

    Kept for backward compatibility. For city-to-city journeys prefer
    search_trains_between_cities(), which tries several stations.
    """

    query = (query or "").strip()

    if not query:
        return {
            "success": False,
            "message": "Station name or city is required.",
            "stations": [],
        }

    search_result = search_railway_stations(
        query=query,
        limit=limit,
    )

    if not search_result["success"]:
        return search_result

    stations = search_result["stations"]

    if not stations:
        return {
            "success": False,
            "message": f"No railway stations found for '{query}'.",
            "stations": [],
        }

    candidates = rank_station_candidates(query, stations)

    if not candidates:
        return {
            "success": False,
            "message": f"No suitable station match found for '{query}'.",
            "stations": [],
        }

    best = candidates[0]

    equally_ranked = [
        item
        for item in candidates
        if (
            item["score"] == best["score"]
            and item["confidence"] == best["confidence"]
        )
    ]

    # Do not silently select between equally ranked stations.
    if len(equally_ranked) > 1:
        return {
            "success": False,
            "message": (
                f"Multiple railway stations match '{query}'. "
                "Please provide a more specific station name or code."
            ),
            "ambiguous": True,
            "stations": [
                {
                    "station_name": item["name"],
                    "station_code": item["code"],
                    "city": item["city"],
                }
                for item in equally_ranked
            ],
        }

    logger.info(
        "Resolved station '%s' to %s (%s).",
        query,
        best["name"],
        best["code"],
    )

    return {
        "success": True,
        "query": query,
        "station_code": best["code"],
        "station_name": best["name"],
        "city": best["city"],
        "station_details": best["station"],
    }


def get_station_candidates(
    query: str,
    max_candidates: int = MAX_STATION_CANDIDATES,
) -> dict:
    """Return the best few stations for a city/station query."""

    search_result = search_railway_stations(query=query, limit=10)

    if not search_result["success"]:
        return {
            "success": False,
            "message": search_result.get("message"),
            "candidates": [],
        }

    candidates = rank_station_candidates(
        query,
        search_result["stations"],
    )

    if not candidates:
        return {
            "success": False,
            "message": (
                f"No railway station found for '{query}'. "
                "Please try a more specific city or station name."
            ),
            "candidates": [],
        }

    return {
        "success": True,
        "candidates": candidates[:max_candidates],
        "all_codes": {item["code"] for item in candidates},
    }


# ============================================================
# 5. TRAIN SEARCH (ONE STATION PAIR)
# ============================================================

def search_trains_between_stations(
    from_station: str,
    to_station: str,
    journey_date: str,
    quota: str = "GN",
    expected_to_name: str = None,
    expected_city: str = None,
    accepted_to_codes: set = None,
):
    """
    Search trains between two railway station codes.

    "No trains on this route" is NOT an error: it returns
    success=True with an empty train list and the API's own message.
    """

    try:
        headers = get_api_headers()
    except RuntimeError as exc:
        return {
            "success": False,
            "message": str(exc),
            "trains": [],
            "total_trains": 0,
        }

    from_station = (from_station or "").strip().upper()
    to_station = (to_station or "").strip().upper()

    if not from_station or not to_station:
        return {
            "success": False,
            "message": "Source and destination station codes are required.",
            "trains": [],
            "total_trains": 0,
        }

    if from_station == to_station:
        return {
            "success": False,
            "message": "Source and destination stations cannot be the same.",
            "trains": [],
            "total_trains": 0,
        }

    try:
        datetime.strptime(journey_date, "%Y-%m-%d")
    except (ValueError, TypeError):
        return {
            "success": False,
            "message": "Journey date must use YYYY-MM-DD format.",
            "trains": [],
            "total_trains": 0,
        }

    if expected_to_name:
        expected_to_name = expected_to_name.strip()

    url = f"{RAILCORE_BASE_URL}/routes/trains"

    params = {
        "from": from_station,
        "to": to_station,
        "date": journey_date,
        "quota": quota,
        "match": "city",
        "trains": "all",
    }

    response = None

    try:
        response = requests.get(
            url,
            headers=headers,
            params=params,
            timeout=REQUEST_TIMEOUT,
        )

        response.raise_for_status()

        result = response.json()

        if not result.get("success"):
            logger.warning(
                "RailCore returned an unsuccessful train response."
            )

            return {
                "success": False,
                "message": _error_message(
                    result.get("error"),
                    "Train search failed.",
                ),
                "trains": [],
                "total_trains": 0,
            }

        data = result.get("data") or {}
        trains = data.get("trains") or []

        valid_trains = []
        rejected_trains = []

        # Log which destination stations RailCore actually returned.
        returned_destinations = {
            str(item.get("to_station_code") or "").strip().upper():
                str(item.get("to_station_name") or "").strip()
            for item in trains
        }

        logger.info(
            "RailCore returned %s trains for %s -> %s. Destinations: %s",
            len(trains),
            from_station,
            to_station,
            returned_destinations,
        )

        accepted_codes = {to_station} | set(accepted_to_codes or [])

        for train in trains:

            actual_code = str(
                train.get("to_station_code") or ""
            ).strip().upper()

            actual_name = str(
                train.get("to_station_name") or ""
            ).strip()

            # A destination is fine when it is the requested station, another
            # station of the same city, or its name contains the city name.
            destination_ok = bool(
                actual_code in accepted_codes
                or city_in_name(actual_name, expected_city)
                or (
                    expected_to_name
                    and destination_matches(actual_name, expected_to_name)
                )
            )

            if not destination_ok:

                if STRICT_DESTINATION_CHECK:
                    rejected_trains.append({
                        "train_number": train.get("train_number"),
                        "reason": "Destination does not match the requested city.",
                        "actual_destination_code": actual_code,
                        "actual_destination_name": actual_name,
                        "expected_destination_name": (
                            expected_city or expected_to_name
                        ),
                    })
                    continue

                # RailCore matched this train by city, so keep it,
                # but flag that it ends at a different station.
                train["destination_differs"] = True

            valid_trains.append(train)

        if rejected_trains:
            logger.warning(
                "Rejected %s inconsistent RailCore train results.",
                len(rejected_trains),
            )

        return {
            "success": True,
            "from_station": data.get(
                "from_station_code",
                from_station,
            ),
            "to_station": data.get(
                "to_station_code",
                to_station,
            ),
            "journey_date": data.get(
                "journey_date",
                journey_date,
            ),
            "trains": valid_trains,
            "total_trains": len(valid_trains),
            "rejected_trains": rejected_trains,
            "rejected_count": len(rejected_trains),
            "message": (
                "Some results were rejected because their "
                "destination did not match the requested route."
                if rejected_trains and not valid_trains
                else None
            ),
        }

    except requests.exceptions.HTTPError:
        error_code, error_message = _extract_api_error(response)

        # "No trains between these stations" is a normal outcome.
        if (
            response is not None
            and response.status_code == 404
            and error_code == "NO_TRAINS_FOUND"
        ):
            logger.info(
                "No trains between %s and %s on %s.",
                from_station,
                to_station,
                journey_date,
            )

            return {
                "success": True,
                "no_trains_found": True,
                "from_station": from_station,
                "to_station": to_station,
                "journey_date": journey_date,
                "trains": [],
                "total_trains": 0,
                "rejected_trains": [],
                "rejected_count": 0,
                "message": (
                    error_message
                    or "No trains were found for this route and date."
                ),
            }

        logger.error(
            "RailCore train-search HTTP error: %s - %s",
            response.status_code if response is not None else "?",
            response.text[:500] if response is not None else "",
        )

        return {
            "success": False,
            "message": (
                error_message
                or f"RailCore API returned HTTP "
                   f"{response.status_code if response is not None else '?'}."
            ),
            "trains": [],
            "total_trains": 0,
        }

    except requests.exceptions.Timeout:
        logger.exception("RailCore train-search request timed out.")

        return {
            "success": False,
            "message": "Train search timed out. Please try again.",
            "trains": [],
            "total_trains": 0,
        }

    except requests.exceptions.RequestException:
        logger.exception("RailCore train-search request failed.")

        return {
            "success": False,
            "message": "Unable to connect to the train service.",
            "trains": [],
            "total_trains": 0,
        }

    except (ValueError, TypeError):
        logger.exception("Invalid response from RailCore train search.")

        return {
            "success": False,
            "message": "Invalid response received from train service.",
            "trains": [],
            "total_trains": 0,
        }


# ============================================================
# 6. TRAIN SEARCH (CITY TO CITY, MULTIPLE STATIONS)
# ============================================================

def search_trains_between_cities(
    from_city: str,
    to_city: str,
    journey_date: str,
) -> dict:
    """
    Search trains between two cities, trying several stations per city.

    A city can have many stations (Delhi: NDLS, NZM, DLI, ANVT ...) and
    a name like "Goa" may match more than one record. Instead of betting
    on a single station code, every plausible station pair is tried
    (best first) and the trains found are merged into one list.
    """

    from_info = get_station_candidates(from_city)

    if not from_info["success"]:
        return {
            "success": False,
            "message": from_info["message"],
            "trains": [],
            "total_trains": 0,
        }

    to_info = get_station_candidates(to_city)

    if not to_info["success"]:
        return {
            "success": False,
            "message": to_info["message"],
            "trains": [],
            "total_trains": 0,
        }

    from_candidates = from_info["candidates"]
    to_candidates = to_info["candidates"]

    logger.info(
        "SOURCE CANDIDATES for '%s': %s",
        from_city,
        [(c["code"], c["name"]) for c in from_candidates],
    )
    logger.info(
        "DESTINATION CANDIDATES for '%s': %s",
        to_city,
        [(c["code"], c["name"]) for c in to_candidates],
    )

    # Best combined rank first, e.g. (0,0), (0,1), (1,0), (1,1) ...
    pairs = sorted(
        (
            (i, j, source, target)
            for i, source in enumerate(from_candidates)
            for j, target in enumerate(to_candidates)
            if source["code"] != target["code"]
        ),
        key=lambda pair: (pair[0] + pair[1], pair[0]),
    )[:MAX_ROUTE_ATTEMPTS]

    if not pairs:
        return {
            "success": False,
            "message": (
                "Source and destination resolve to the same railway "
                "station. Please check your route."
            ),
            "trains": [],
            "total_trains": 0,
        }

    started = time.monotonic()

    attempts = []
    found_routes = []
    merged_trains = []
    rejected_trains = []
    seen_trains = set()
    hard_error = None

    for _, _, source, target in pairs:

        if time.monotonic() - started > TRAIN_SEARCH_TIME_BUDGET:
            logger.warning("Train search time budget reached.")
            break

        result = search_trains_between_stations(
            from_station=source["code"],
            to_station=target["code"],
            journey_date=journey_date,
            expected_to_name=target["name"],
            expected_city=to_city,
            accepted_to_codes=to_info["all_codes"],
        )

        attempts.append({
            "from_station": source["code"],
            "to_station": target["code"],
            "success": result.get("success", False),
            "total_trains": result.get("total_trains", 0),
        })

        # Real failures (bad key, timeout, outage): stop, do not hammer API.
        if not result.get("success"):
            hard_error = result.get("message")
            break

        rejected_trains.extend(result.get("rejected_trains", []))

        if not result.get("trains"):
            continue

        new_trains = 0

        for train in result["trains"]:
            key = (
                train.get("train_number"),
                train.get("from_station_code"),
                train.get("to_station_code"),
            )

            if key in seen_trains:
                continue

            seen_trains.add(key)
            merged_trains.append(train)
            new_trains += 1

        # Same trains as an earlier station pair: nothing new to count.
        if new_trains == 0:
            continue

        found_routes.append({
            "from_station": source["code"],
            "from_station_name": source["name"],
            "to_station": target["code"],
            "to_station_name": target["name"],
            "trains": new_trains,
        })

        if len(found_routes) >= MAX_ROUTES_WITH_TRAINS:
            break

    # Trains found on at least one station pair.
    if merged_trains:
        merged_trains.sort(
            key=lambda train: str(train.get("departure_time") or "99:99")
        )

        return {
            "success": True,
            "from_station": found_routes[0]["from_station"],
            "to_station": found_routes[0]["to_station"],
            "journey_date": journey_date,
            "trains": merged_trains,
            "total_trains": len(merged_trains),
            "rejected_trains": rejected_trains,
            "rejected_count": len(rejected_trains),
            "searched_routes": found_routes,
            "attempts": attempts,
            "message": None,
        }

    # A real API failure happened before any trains were found.
    if hard_error:
        return {
            "success": False,
            "message": hard_error,
            "trains": [],
            "total_trains": 0,
            "attempts": attempts,
        }

    # Every station pair simply had no trains.
    tried = ", ".join(
        f"{a['from_station']}→{a['to_station']}" for a in attempts
    )

    return {
        "success": True,
        "no_trains_found": True,
        "from_station": from_candidates[0]["code"],
        "to_station": to_candidates[0]["code"],
        "journey_date": journey_date,
        "trains": [],
        "total_trains": 0,
        "rejected_trains": rejected_trains,
        "rejected_count": len(rejected_trains),
        "attempts": attempts,
        "message": (
            f"No trains were found between {from_city} and {to_city} "
            f"on {journey_date} (stations checked: {tried}). "
            "Try a different date or a nearby station."
        ),
    }


# ============================================================
# 7. LOCAL TEST
# ============================================================

if __name__ == "__main__":

    logging.basicConfig(level=logging.INFO)

    print("\nSearching Pune stations...")

    print(search_railway_stations("Pune"))

    print("\nStation candidates for Goa...")

    print(get_station_candidates("Goa"))

    print("\nCity to city search...")

    print(search_trains_between_cities("Goa", "Delhi", "2026-12-21"))

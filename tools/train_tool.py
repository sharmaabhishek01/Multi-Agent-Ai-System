
import os
import logging
import re
from datetime import datetime

import requests
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger(__name__)

RAILCORE_BASE_URL = "https://ir.railcore.tech/v1"
REQUEST_TIMEOUT = 25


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
                "message": result.get(
                    "error",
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

        return {
            "success": False,
            "message": (
                f"Station search returned HTTP "
                f"{response.status_code}."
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

    except (ValueError, TypeError):
        logger.exception("Invalid station-search response.")

        return {
            "success": False,
            "message": "Invalid response from station search service.",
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
# 4. DYNAMIC STATION CODE RESOLUTION
# ============================================================

def resolve_station_code(
    query: str,
    limit: int = 10,
) -> dict:
    """
    Resolve a user-provided city/station/code to a railway code.

    Uses live RailCore station search instead of a hardcoded
    city-to-station dictionary.

    If multiple equally suitable stations are returned,
    the function reports ambiguity rather than guessing.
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
            "message": (
                f"No railway stations found for '{query}'."
            ),
            "stations": [],
        }

    normalized_query = normalize_station_name(query)

    candidates = []

    for station in stations:

        if not isinstance(station, dict):
            continue

        code = get_station_code(station)
        name = get_station_name(station)
        city = get_station_city(station)

        if not code:
            continue

        normalized_name = normalize_station_name(name)
        normalized_city = normalize_station_name(city)
        normalized_code = normalize_station_name(code)

        score = 0

        # Exact station code match.
        if normalized_code == normalized_query:
            score = 120

        # Exact station-name match.
        elif normalized_name == normalized_query:
            score = 110

        # Exact city-name match.
        elif normalized_city == normalized_query:
            score = 100

        # Partial station-name match.
        elif (
            normalized_name.startswith(normalized_query)
            or normalized_query.startswith(normalized_name)
        ):
            score = 80

        # Partial city-name match.
        elif (
            normalized_city
            and (
                normalized_city.startswith(normalized_query)
                or normalized_query.startswith(normalized_city)
            )
        ):
            score = 70

        # Match station name or city containing the query.
        elif (
            normalized_query in normalized_name
            or (
                normalized_city
                and normalized_query in normalized_city
            )
        ):
            score = 50

        if score == 0:
            continue

        # Use provider confidence only when available.
        confidence = station.get("confidence")

        try:
            confidence = float(confidence or 0)
        except (ValueError, TypeError):
            confidence = 0

        candidates.append({
            "code": code,
            "name": name,
            "city": city,
            "score": score,
            "confidence": confidence,
            "station": station,
        })

    if not candidates:
        return {
            "success": False,
            "message": (
                f"No suitable station match found for '{query}'."
            ),
            "stations": [],
        }

    # Highest relevance first, then provider confidence.
    candidates.sort(
        key=lambda item: (
            item["score"],
            item["confidence"],
        ),
        reverse=True,
    )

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


# ============================================================
# 5. TRAIN SEARCH
# ============================================================

def search_trains_between_stations(
    from_station: str,
    to_station: str,
    journey_date: str,
    quota: str = "GN",
    expected_to_name: str = None,
):
    """
    Search trains between railway stations.

    from_station and to_station must be valid station codes.

    Dynamic station resolution is handled separately through
    resolve_station_code().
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
                "message": result.get(
                    "error",
                    "Train search failed.",
                ),
                "trains": [],
                "total_trains": 0,
            }

        data = result.get("data") or {}
        trains = data.get("trains") or []

        valid_trains = []
        rejected_trains = []

        for train in trains:

            actual_code = str(
                train.get("to_station_code") or ""
            ).strip().upper()

            actual_name = str(
                train.get("to_station_name") or ""
            ).strip()

            # Destination station code must match exactly.
            if actual_code != to_station:
                rejected_trains.append({
                    "train_number": train.get("train_number"),
                    "reason": "Destination station code mismatch.",
                    "actual_destination_code": actual_code,
                    "actual_destination_name": actual_name,
                })
                continue

            # Validate the destination name if provided.
            if expected_to_name and not destination_matches(
                actual_name,
                expected_to_name,
            ):
                rejected_trains.append({
                    "train_number": train.get("train_number"),
                    "reason": "Destination station name mismatch.",
                    "actual_destination_code": actual_code,
                    "actual_destination_name": actual_name,
                    "expected_destination_name": expected_to_name,
                })
                continue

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
        logger.error(
            "RailCore train-search HTTP error: %s - %s",
            response.status_code,
            response.text[:500],
        )

        return {
            "success": False,
            "message": (
                f"RailCore API returned HTTP {response.status_code}."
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
# 6. LOCAL TEST
# ============================================================

if __name__ == "__main__":

    logging.basicConfig(level=logging.INFO)

    print("\nSearching Pune stations...")

    result = search_railway_stations("Pune")

    print(result)

    print("\nResolving Pune station...")

    resolved = resolve_station_code("Pune")

    print(resolved)

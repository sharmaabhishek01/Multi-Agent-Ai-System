
"""
Trip storage (PostgreSQL).

Stores generated travel plans in PostgreSQL using JSONB.

LangGraph checkpoint state is stored separately by PostgresSaver.

The frontend identifies a browser using X-Client-Id.
This is an anonymous identifier, NOT authentication.
"""

import os
import re
from typing import Any, Optional
from uuid import UUID, uuid4

import psycopg
from dotenv import load_dotenv
from psycopg.rows import dict_row
from psycopg.types.json import Jsonb


# ============================================================
# 1. CONFIGURATION
# ============================================================

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

DEFAULT_HISTORY_LIMIT = 50
MAX_HISTORY_LIMIT = 100

CLIENT_ID_PATTERN = re.compile(
    r"^[A-Za-z0-9_-]{8,100}$"
)

THREAD_ID_PATTERN = re.compile(
    r"^[A-Za-z0-9_.:-]{1,128}$"
)

MAX_QUERY_LENGTH = 5000


# ============================================================
# 2. DATABASE SCHEMA
# ============================================================

SCHEMA = [

    """
    CREATE TABLE IF NOT EXISTS travel_trips (
        id UUID PRIMARY KEY,
        client_id TEXT NOT NULL,
        thread_id TEXT NOT NULL,
        query TEXT NOT NULL,
        result JSONB NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
    """,

    """
    CREATE INDEX IF NOT EXISTS travel_trips_client_created_idx
    ON travel_trips (client_id, created_at DESC)
    """
]


# ============================================================
# 3. VALIDATION HELPERS
# ============================================================

def _validate_client_id(client_id: str) -> None:

    if (
        not isinstance(client_id, str)
        or not CLIENT_ID_PATTERN.fullmatch(client_id)
    ):
        raise ValueError("Invalid client_id")


def _validate_thread_id(thread_id: str) -> None:

    if (
        not isinstance(thread_id, str)
        or not THREAD_ID_PATTERN.fullmatch(thread_id)
    ):
        raise ValueError("Invalid thread_id")


def _validate_query(query: str) -> None:

    if not isinstance(query, str) or not query.strip():
        raise ValueError("Query cannot be empty")

    if len(query) > MAX_QUERY_LENGTH:
        raise ValueError("Query exceeds maximum allowed length")


def _validate_limit(limit: int) -> int:

    if isinstance(limit, bool) or not isinstance(limit, int):
        raise ValueError("Limit must be an integer")

    if limit < 1 or limit > MAX_HISTORY_LIMIT:
        raise ValueError(
            f"Limit must be between 1 and {MAX_HISTORY_LIMIT}"
        )

    return limit


# ============================================================
# 4. DATABASE CONNECTION
# ============================================================

def _connect():

    if not DATABASE_URL:
        raise RuntimeError(
            "DATABASE_URL is missing from the .env file"
        )

    return psycopg.connect(
        DATABASE_URL,
        connect_timeout=10,
        autocommit=True,
        prepare_threshold=None,
        row_factory=dict_row,
        options="-c statement_timeout=15000"
    )


# ============================================================
# 5. RESPONSE FORMATTER
# ============================================================

def _summary(row: dict) -> dict:

    return {
        "id": str(row["id"]),
        "query": row["query"],
        "created_at": row["created_at"].isoformat()
    }


# ============================================================
# 6. INITIALIZE DATABASE
# ============================================================

def init_db() -> None:
    """
    Create the travel_trips table and indexes
    if they do not already exist.
    """

    if not DATABASE_URL:
        raise RuntimeError(
            "DATABASE_URL is missing from the .env file"
        )

    with _connect() as conn:

        for statement in SCHEMA:
            conn.execute(statement)


# ============================================================
# 7. SAVE TRAVEL PLAN
# ============================================================

def save_trip(
    client_id: str,
    thread_id: str,
    query: str,
    result: Any
) -> dict:
    """
    Save a generated travel plan.

    Returns:
        {
            id,
            query,
            created_at
        }
    """

    _validate_client_id(client_id)
    _validate_thread_id(thread_id)
    _validate_query(query)

    if not isinstance(result, dict):
        raise ValueError("Travel result must be a dictionary")

    trip_id = uuid4()

    with _connect() as conn:

        row = conn.execute(
            """
            INSERT INTO travel_trips (
                id,
                client_id,
                thread_id,
                query,
                result
            )
            VALUES (%s, %s, %s, %s, %s)
            RETURNING id, query, created_at
            """,
            (
                trip_id,
                client_id,
                thread_id,
                query.strip(),
                Jsonb(result)
            )
        ).fetchone()

    return _summary(row)


# ============================================================
# 8. LIST TRAVEL HISTORY
# ============================================================

def list_trips(
    client_id: str,
    limit: int = DEFAULT_HISTORY_LIMIT
) -> list:
    """
    Retrieve recent trips belonging to one client.
    """

    _validate_client_id(client_id)
    limit = _validate_limit(limit)

    with _connect() as conn:

        rows = conn.execute(
            """
            SELECT id, query, created_at
            FROM travel_trips
            WHERE client_id = %s
            ORDER BY created_at DESC, id DESC
            LIMIT %s
            """,
            (client_id, limit)
        ).fetchall()

    return [_summary(row) for row in rows]


# ============================================================
# 9. GET SINGLE TRAVEL PLAN
# ============================================================

def get_trip(
    client_id: str,
    trip_id: UUID
) -> Optional[dict]:
    """
    Retrieve one trip only if it belongs to the client.
    """

    _validate_client_id(client_id)

    if not isinstance(trip_id, UUID):
        raise ValueError("Invalid trip_id")

    with _connect() as conn:

        row = conn.execute(
            """
            SELECT id, query, result, created_at
            FROM travel_trips
            WHERE id = %s AND client_id = %s
            """,
            (trip_id, client_id)
        ).fetchone()

    if row is None:
        return None

    return {
        **_summary(row),
        "result": row["result"]
    }


# ============================================================
# 10. DELETE SINGLE TRIP
# ============================================================

def delete_trip(
    client_id: str,
    trip_id: UUID
) -> bool:
    """
    Delete a trip only if it belongs to the client.
    """

    _validate_client_id(client_id)

    if not isinstance(trip_id, UUID):
        raise ValueError("Invalid trip_id")

    with _connect() as conn:

        cursor = conn.execute(
            """
            DELETE FROM travel_trips
            WHERE id = %s AND client_id = %s
            """,
            (trip_id, client_id)
        )

        return cursor.rowcount > 0


# ============================================================
# 11. DELETE ALL CLIENT TRIPS
# ============================================================

def delete_all_trips(client_id: str) -> int:
    """
    Delete all trips belonging to one client.

    Returns the number of deleted records.
    """

    _validate_client_id(client_id)

    with _connect() as conn:

        cursor = conn.execute(
            """
            DELETE FROM travel_trips
            WHERE client_id = %s
            """,
            (client_id,)
        )

        return cursor.rowcount

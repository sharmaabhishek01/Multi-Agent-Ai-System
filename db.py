"""
Trip storage (PostgreSQL).

Uses the same DATABASE_URL as main.py. LangGraph's checkpointer keeps its own
internal state in its own tables; this module adds one plain table,
`travel_trips`, that the frontend can list, open and delete.

Each browser identifies itself with an anonymous client id (the X-Client-Id
header). This separates one browser's trips from another's, but it is NOT
authentication: anyone who knows a client id can read that client's trips.
Add real user accounts before storing anything sensitive.
"""

import os
from typing import Any, Optional
from uuid import UUID, uuid4

import psycopg
from dotenv import load_dotenv
from psycopg.rows import dict_row
from psycopg.types.json import Jsonb

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

SCHEMA = [
    """
CREATE TABLE IF NOT EXISTS travel_trips (
    id          UUID PRIMARY KEY,
    client_id   TEXT        NOT NULL,
    thread_id   TEXT        NOT NULL,
    query       TEXT        NOT NULL,
    result      JSONB       NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
)
""",
    """
CREATE INDEX IF NOT EXISTS travel_trips_client_created_idx
    ON travel_trips (client_id, created_at DESC)
""",
]


def _connect():
    if not DATABASE_URL:
        raise RuntimeError("DATABASE_URL is missing from .env file")
    # One short-lived connection per call: simple and safe across FastAPI's
    # worker threads. Switch to psycopg_pool if traffic grows.
    return psycopg.connect(
        DATABASE_URL, autocommit=True, prepare_threshold=None, row_factory=dict_row
    )


def _summary(row: dict) -> dict:
    return {
        "id": str(row["id"]),
        "query": row["query"],
        "created_at": row["created_at"].isoformat(),
    }


def init_db() -> None:
    with _connect() as conn:
        for statement in SCHEMA:  # one statement per call
            conn.execute(statement)


def save_trip(client_id: str, thread_id: str, query: str, result: Any) -> dict:
    trip_id = uuid4()
    with _connect() as conn:
        row = conn.execute(
            """
            INSERT INTO travel_trips (id, client_id, thread_id, query, result)
            VALUES (%s, %s, %s, %s, %s)
            RETURNING id, query, created_at
            """,
            (trip_id, client_id, thread_id, query, Jsonb(result)),
        ).fetchone()
    return _summary(row)


def list_trips(client_id: str, limit: int = 50) -> list:
    with _connect() as conn:
        rows = conn.execute(
            """
            SELECT id, query, created_at
            FROM travel_trips
            WHERE client_id = %s
            ORDER BY created_at DESC
            LIMIT %s
            """,
            (client_id, limit),
        ).fetchall()
    return [_summary(r) for r in rows]


def get_trip(client_id: str, trip_id: UUID) -> Optional[dict]:
    with _connect() as conn:
        row = conn.execute(
            """
            SELECT id, query, result, created_at
            FROM travel_trips
            WHERE id = %s AND client_id = %s
            """,
            (trip_id, client_id),
        ).fetchone()
    if row is None:
        return None
    return {**_summary(row), "result": row["result"]}


def delete_trip(client_id: str, trip_id: UUID) -> bool:
    with _connect() as conn:
        cur = conn.execute(
            "DELETE FROM travel_trips WHERE id = %s AND client_id = %s",
            (trip_id, client_id),
        )
        return cur.rowcount > 0


def delete_all_trips(client_id: str) -> int:
    with _connect() as conn:
        cur = conn.execute(
            "DELETE FROM travel_trips WHERE client_id = %s", (client_id,)
        )
        return cur.rowcount


import hashlib
import logging
import re
from contextlib import asynccontextmanager
from typing import Optional
from uuid import UUID

import psycopg
import db

from fastapi import FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from main import run_travel_agent, init_agent, close_agent


log = logging.getLogger("uvicorn.error")


# ============================================================
# 1. APPLICATION LIFECYCLE
# ============================================================

@asynccontextmanager
async def lifespan(app: FastAPI):

    # Initialize the trips database.
    # If initialization fails, stop application startup.
    db.init_db()

    # Initialize LangGraph PostgreSQL connection pool.
    init_agent()

    log.info("AI Travel Planner backend initialized")

    try:
        yield

    finally:
        close_agent()
        log.info("AI Travel Planner backend shut down")


# ============================================================
# 2. FASTAPI APPLICATION
# ============================================================

app = FastAPI(
    title="AI Travel Planner API",
    description="AI-powered travel planning backend",
    version="1.0.0",
    lifespan=lifespan
)


# ============================================================
# 3. CORS CONFIGURATION
# ============================================================

app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"http://(localhost|127\.0\.0\.1):\d+",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# 4. VALIDATION PATTERNS
# ============================================================

CLIENT_ID_PATTERN = re.compile(
    r"^[A-Za-z0-9_-]{8,100}$"
)

THREAD_ID_PATTERN = re.compile(
    r"^[A-Za-z0-9_.:-]{1,128}$"
)


# ============================================================
# 5. REQUEST MODEL
# ============================================================

class TravelRequest(BaseModel):

    user_query: str = Field(
        min_length=1,
        max_length=5000
    )

    thread_id: str = Field(
        min_length=1,
        max_length=128,
        pattern=r"^[A-Za-z0-9_.:-]+$"
    )


# ============================================================
# 6. CLIENT ID VALIDATION
# ============================================================

def require_client_id(
    x_client_id: Optional[str]
) -> str:

    if (
        not x_client_id
        or not CLIENT_ID_PATTERN.fullmatch(x_client_id)
    ):

        raise HTTPException(
            status_code=400,
            detail="Missing or invalid X-Client-Id header."
        )

    return x_client_id


# ============================================================
# 7. THREAD OWNERSHIP
# ============================================================

def get_scoped_thread_id(
    client_id: str,
    thread_id: str
) -> str:
    """
    Generate a separate LangGraph checkpoint thread
    for each client and requested conversation.

    The original thread ID is never used directly
    as the LangGraph checkpoint ID.
    """

    combined_id = f"{client_id}:{thread_id}"

    return hashlib.sha256(
        combined_id.encode("utf-8")
    ).hexdigest()


# ============================================================
# 8. ERROR HANDLING
# ============================================================

def storage_unavailable() -> HTTPException:

    return HTTPException(
        status_code=503,
        detail="Trip storage is unavailable right now."
    )


# ============================================================
# 9. HOME ENDPOINT
# ============================================================

@app.get("/")
def home():

    return {
        "success": True,
        "message": "AI Travel Planner API is running"
    }


# ============================================================
# 10. PLAN TRAVEL ENDPOINT
# ============================================================

@app.post("/plan-travel")
def plan_travel(
    request: TravelRequest,
    x_client_id: Optional[str] = Header(default=None),
):

    # Validate client ID.
    client_id = require_client_id(x_client_id)

    # Validate user query.
    user_query = request.user_query.strip()

    if not user_query:

        raise HTTPException(
            status_code=400,
            detail="Please enter a travel query."
        )

    # Validate thread ID.
    if not THREAD_ID_PATTERN.fullmatch(request.thread_id):

        raise HTTPException(
            status_code=400,
            detail="Invalid thread ID."
        )

    # Generate a client-specific checkpoint thread ID.
    scoped_thread_id = get_scoped_thread_id(
        client_id,
        request.thread_id
    )

    # Execute LangGraph travel planning.
    try:

        result = run_travel_agent(
            user_input=user_query,
            thread_id=scoped_thread_id
        )

    except Exception:

        log.exception("Travel planning failed")

        raise HTTPException(
            status_code=500,
            detail=(
                "Travel planning failed. "
                "Please check the backend logs."
            )
        )

    # Save the generated travel plan.
    trip = None

    try:

        trip = db.save_trip(
            client_id,
            request.thread_id,
            user_query,
            result
        )

    except Exception:

        # Do not discard a successfully generated travel plan
        # if trip storage fails.
        log.exception(
            "Travel plan generated but could not be saved"
        )

    return {
        "success": True,
        "data": result,
        "trip": trip
    }


# ============================================================
# 11. LIST TRIPS ENDPOINT
# ============================================================

@app.get("/trips")
def list_trips(
    x_client_id: Optional[str] = Header(default=None)
):

    client_id = require_client_id(x_client_id)

    try:

        trips = db.list_trips(client_id)

        return {
            "success": True,
            "trips": trips
        }

    except psycopg.Error:

        log.exception("list_trips failed")

        raise storage_unavailable()


# ============================================================
# 12. GET SINGLE TRIP ENDPOINT
# ============================================================

@app.get("/trips/{trip_id}")
def get_trip(
    trip_id: UUID,
    x_client_id: Optional[str] = Header(default=None)
):

    client_id = require_client_id(x_client_id)

    try:

        trip = db.get_trip(
            client_id,
            trip_id
        )

    except psycopg.Error:

        log.exception("get_trip failed")

        raise storage_unavailable()

    if trip is None:

        raise HTTPException(
            status_code=404,
            detail="Trip not found."
        )

    return {
        "success": True,
        "trip": trip
    }


# ============================================================
# 13. DELETE SINGLE TRIP ENDPOINT
# ============================================================

@app.delete("/trips/{trip_id}")
def delete_trip(
    trip_id: UUID,
    x_client_id: Optional[str] = Header(default=None)
):

    client_id = require_client_id(x_client_id)

    try:

        deleted = db.delete_trip(
            client_id,
            trip_id
        )

    except psycopg.Error:

        log.exception("delete_trip failed")

        raise storage_unavailable()

    if not deleted:

        raise HTTPException(
            status_code=404,
            detail="Trip not found."
        )

    return {
        "success": True,
        "message": "Trip deleted successfully."
    }


# ============================================================
# 14. DELETE ALL TRIPS ENDPOINT
# ============================================================

@app.delete("/trips")
def delete_all_trips(
    x_client_id: Optional[str] = Header(default=None)
):

    client_id = require_client_id(x_client_id)

    try:

        count = db.delete_all_trips(client_id)

    except psycopg.Error:

        log.exception("delete_all_trips failed")

        raise storage_unavailable()

    return {
        "success": True,
        "message": "All trips deleted successfully.",
        "deleted": count
    }

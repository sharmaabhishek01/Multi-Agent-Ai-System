import logging
import re
from contextlib import asynccontextmanager
from typing import Optional
from uuid import UUID

import psycopg
from fastapi import FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from main import run_travel_agent

log = logging.getLogger("uvicorn.error")

import db

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create the trips table if it does not exist yet.
    try:
        db.init_db()
    except Exception:
        log.exception("Could not prepare the travel_trips table")
    yield


app = FastAPI(title="AI Travel Planner API", lifespan=lifespan)

# Allow the Vite dev server on ANY local port (5173, 5174, ...).
# Vite silently moves to the next port when 5173 is busy, which would
# otherwise make the browser block every response from this API.
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"http://(localhost|127\.0\.0\.1):\d+",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

CLIENT_ID_PATTERN = re.compile(r"^[A-Za-z0-9_-]{8,100}$")


class TravelRequest(BaseModel):
    user_query: str
    thread_id: str


def require_client_id(x_client_id: Optional[str]) -> str:
    if not x_client_id or not CLIENT_ID_PATTERN.match(x_client_id):
        raise HTTPException(status_code=400, detail="Missing or invalid X-Client-Id header.")
    return x_client_id


def storage_unavailable() -> HTTPException:
    return HTTPException(status_code=503, detail="Trip storage is unavailable right now.")


@app.get("/")
def home():
    return {
        "message": "AI Travel Planner API is running"
    }


@app.post("/plan-travel")
def plan_travel(
    request: TravelRequest,
    x_client_id: Optional[str] = Header(default=None),
):
    if not request.user_query.strip():
        raise HTTPException(
            status_code=400,
            detail="Please enter a travel query."
        )

    try:
        result = run_travel_agent(
            user_input=request.user_query,
            thread_id=request.thread_id
        )
    except Exception:
        log.exception("Travel planning failed")
        raise HTTPException(
            status_code=500,
            detail="Travel planning failed. Please check the backend logs."
        )

    # Save the finished plan. A storage problem must never throw away a plan
    # the user just waited a minute for, so on failure we still return it.
    trip = None
    if x_client_id and CLIENT_ID_PATTERN.match(x_client_id):
        try:
            trip = db.save_trip(
                x_client_id, request.thread_id, request.user_query, result
            )
        except Exception:
            log.exception("Plan was created but could not be saved")

    return {
        "success": True,
        "data": result,
        "trip": trip,  # {id, query, created_at}, or null if it was not saved
    }


@app.get("/trips")
def list_trips(x_client_id: Optional[str] = Header(default=None)):
    client_id = require_client_id(x_client_id)
    try:
        return {"trips": db.list_trips(client_id)}
    except psycopg.Error:
        log.exception("list_trips failed")
        raise storage_unavailable()


@app.get("/trips/{trip_id}")
def get_trip(trip_id: UUID, x_client_id: Optional[str] = Header(default=None)):
    client_id = require_client_id(x_client_id)
    try:
        trip = db.get_trip(client_id, trip_id)
    except psycopg.Error:
        log.exception("get_trip failed")
        raise storage_unavailable()
    if trip is None:
        raise HTTPException(status_code=404, detail="Trip not found.")
    return {"trip": trip}


@app.delete("/trips/{trip_id}")
def delete_trip(trip_id: UUID, x_client_id: Optional[str] = Header(default=None)):
    client_id = require_client_id(x_client_id)
    try:
        deleted = db.delete_trip(client_id, trip_id)
    except psycopg.Error:
        log.exception("delete_trip failed")
        raise storage_unavailable()
    if not deleted:
        raise HTTPException(status_code=404, detail="Trip not found.")
    return {"success": True}


@app.delete("/trips")
def delete_all_trips(x_client_id: Optional[str] = Header(default=None)):
    client_id = require_client_id(x_client_id)
    try:
        count = db.delete_all_trips(client_id)
    except psycopg.Error:
        log.exception("delete_all_trips failed")
        raise storage_unavailable()
    return {"success": True, "deleted": count}

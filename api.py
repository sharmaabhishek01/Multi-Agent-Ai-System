from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from main import run_travel_agent

app = FastAPI(title="AI Travel Planner API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class TravelRequest(BaseModel):
    user_query: str
    thread_id: str


@app.get("/")
def home():
    return {
        "message": "AI Travel Planner API is running"
    }


@app.post("/plan-travel")
def plan_travel(request: TravelRequest):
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

        return {
            "success": True,
            "data": result
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Travel planning failed. Please check the backend logs."
        )

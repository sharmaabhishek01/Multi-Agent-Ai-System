
import os
import operator
from typing import Any, TypedDict, Annotated

import psycopg
from dotenv import load_dotenv

from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.postgres import PostgresSaver

from langchain_core.messages import (
    AnyMessage,
    HumanMessage,
    AIMessage,
    SystemMessage,
)

from langchain_groq import ChatGroq

from tools.tavily_tool import tavily_search
from tools.flight_tool import search_flights


load_dotenv()


# --------------------------------
# 1. LLM Configuration
# --------------------------------

llm = ChatGroq(
    model="openai/gpt-oss-120b"
)


# --------------------------------
# 2. Database Configuration
# --------------------------------

DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise ValueError("DATABASE_URL is missing from .env file")


# Keep the connection alive while the application runs.
# Do not put this connection inside a `with` block.

db_connection = psycopg.connect(
    DATABASE_URL,
    autocommit=True,
    prepare_threshold=0
)


# --------------------------------
# 3. Travel State
# --------------------------------

class TravelState(TypedDict):
    messages: Annotated[list[AnyMessage], operator.add]
    user_query: str
    flight_result: Any
    hotel_result: Any
    itinerary: str
    llm_call: int


# --------------------------------
# 4. Flight Agent
# --------------------------------

def flight_agent(state: TravelState):

    query = state["user_query"]

    flight_data = search_flights(query)

    return {
        "flight_result": flight_data,
        "messages": [
            AIMessage(
                content="Flight results fetched successfully"
            )
        ]
    }


# --------------------------------
# 5. Hotel Agent
# --------------------------------

def hotel_agent(state: TravelState):

    query = f"Find the best hotels for {state['user_query']}"

    hotel_data = tavily_search(query)

    return {
        "hotel_result": hotel_data,
        "messages": [
            AIMessage(
                content="Hotel information fetched successfully"
            )
        ]
    }


# --------------------------------
# 6. Itinerary Agent
# --------------------------------

def itinerary_agent(state: TravelState):

    prompt = f"""
    Create a detailed travel itinerary.

    User Query:
    {state['user_query']}

    Flight Results:
    {state['flight_result']}

    Hotel Results:
    {state['hotel_result']}
    """

    response = llm.invoke([
        SystemMessage(
            content="You are an expert travel planner."
        ),
        HumanMessage(content=prompt)
    ])

    return {
        "itinerary": response.content,
        "messages": [response],
        "llm_call": state.get("llm_call", 0) + 1
    }


# --------------------------------
# 7. Final Agent
# --------------------------------

def final_agent(state: TravelState):

    final_prompt = f"""
    Generate a comprehensive final travel response.

    User Query:
    {state['user_query']}

    Flights:
    {state['flight_result']}

    Hotels:
    {state['hotel_result']}

    Itinerary:
    {state['itinerary']}

    Present the result in a clear, organized format.
    """

    response = llm.invoke([
        SystemMessage(
            content="You are a professional AI travel assistant."
        ),
        HumanMessage(content=final_prompt)
    ])

    return {
        "messages": [response],
        "llm_call": state.get("llm_call", 0) + 1
    }


# --------------------------------
# 8. Build LangGraph
# --------------------------------

graph = StateGraph(TravelState)

graph.add_node("flight_agent", flight_agent)
graph.add_node("hotel_agent", hotel_agent)
graph.add_node("itinerary_agent", itinerary_agent)
graph.add_node("final_agent", final_agent)


# --------------------------------
# 9. Graph Connections
# --------------------------------

graph.add_edge(START, "flight_agent")
graph.add_edge("flight_agent", "hotel_agent")
graph.add_edge("hotel_agent", "itinerary_agent")
graph.add_edge("itinerary_agent", "final_agent")
graph.add_edge("final_agent", END)


# --------------------------------
# 10. PostgreSQL Checkpointer
# --------------------------------

checkpointer = PostgresSaver(db_connection)

checkpointer.setup()

travel_app = graph.compile(
    checkpointer=checkpointer
)


# --------------------------------
# 11. Main Travel Agent Function
# --------------------------------

def run_travel_agent(user_input: str, thread_id: str):

    config = {
        "configurable": {
            "thread_id": thread_id
        }
    }

    result = travel_app.invoke(
        {
            "messages": [
                HumanMessage(content=user_input)
            ],
            "user_query": user_input,
            "flight_result": "",
            "hotel_result": "",
            "itinerary": "",
            "llm_call": 0
        },
        config=config
    )

    return {
        "answer": result["messages"][-1].content,
        "flight_result": result["flight_result"],
        "hotel_result": result["hotel_result"],
        "itinerary": result["itinerary"],
        "llm_calls": result["llm_call"]
    }

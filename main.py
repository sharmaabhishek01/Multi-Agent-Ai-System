
import os
from typing import TypedDict, Annotated
import operator

import psycopg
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

from dotenv import load_dotenv

load_dotenv()


# LLM
llm = ChatGroq(
    model="openai/gpt-oss-120b"
)


# Database
DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise ValueError("DATABASE_URL is missing from .env file")


# State
class TravelState(TypedDict):
    messages: Annotated[list[AnyMessage], operator.add]
    user_query: str
    flight_result: str
    hotel_result: str
    itinerary: str
    llm_call: int


# Flight Agent
def flight_agent(state: TravelState):

    query = state["user_query"]

    flight_data = search_flights(query)

    return {
        "flight_result": flight_data,
        "messages": [
            AIMessage(content="Flight results fetched successfully")
        ],
        "llm_call": state.get("llm_call", 0) + 1
    }


# Hotel Agent
def hotel_agent(state: TravelState):

    query = f"Find the best hotels for {state['user_query']}"

    hotel_results = tavily_search(query)

    return {
        "hotel_result": hotel_results,
        "messages": [
            AIMessage(content="Hotel information fetched successfully")
        ],
        "llm_call": state.get("llm_call", 0) + 1
    }


# Itinerary Agent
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


# Final Agent
def final_agent(state: TravelState):

    final_prompt = f"""
    Generate a comprehensive final travel response.

    Flights:
    {state['flight_result']}

    Hotels:
    {state['hotel_result']}

    Itinerary:
    {state['itinerary']}
    """

    response = llm.invoke([
        HumanMessage(content=final_prompt)
    ])

    return {
        "messages": [response],
        "llm_call": state.get("llm_call", 0) + 1
    }


# Build Graph
graph = StateGraph(TravelState)

graph.add_node("flight_agent", flight_agent)
graph.add_node("hotel_agent", hotel_agent)
graph.add_node("itinerary_agent", itinerary_agent)
graph.add_node("final_agent", final_agent)


# Graph Connections
graph.add_edge(START, "flight_agent")
graph.add_edge("flight_agent", "hotel_agent")
graph.add_edge("hotel_agent", "itinerary_agent")
graph.add_edge("itinerary_agent", "final_agent")
graph.add_edge("final_agent", END)


# PostgreSQL Checkpointer
with psycopg.connect(
    DATABASE_URL,
    autocommit=True,
    prepare_threshold=0
) as conn:

    checkpointer = PostgresSaver(conn)

    checkpointer.setup()

    app = graph.compile(checkpointer=checkpointer)

    if __name__ == "__main__":

        config = {
            "configurable": {
                "thread_id": "user_abhishek"
            }
        }

        user_input = input("Enter travel request: ")

        result = app.invoke(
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

        print("\n========== FINAL RESPONSE ==========\n")

        # Print only the final agent response
        print(result["messages"][-1].content)

        print("\nLLM Calls:", result["llm_call"])

import os 
from dotenv import load_dotenv

from typing import TypedDict, Annotated, Literal
import operator
import uuid
import json
from pydantic import BaseModel

from pymongo import MongoClient
from langgraph.checkpoint.mongodb import MongoDBSaver

from langgraph.graph import StateGraph, START, END
from langchain_core.messages import (
    AnyMessage,
    HumanMessage,
    AIMessage,
    SystemMessage,
)
from langchain_groq import ChatGroq
from tools.travily_tool import tavily_search
from tools.flight_tool import search_flights


load_dotenv()


def get_mongodb_uri():
    mongodb_uri = os.getenv("MONGODB_URI")

    if not mongodb_uri:
        raise ValueError(
            "MONGODB_URI is missing. Please add it to your .env file."
        )

    return mongodb_uri


GROQ_API_KEY = os.getenv("GROQ_API_KEY")
if not GROQ_API_KEY:
    raise ValueError("GROQ_API_KEY is missing. Please add it to your .env file.")


# =========================
# LLM
# =========================

llm = ChatGroq(
    model="llama-3.3-70b-versatile",
    api_key=GROQ_API_KEY
)


# =========================
# State
# =========================

class TravelState(TypedDict):
    messages: Annotated[list[AnyMessage], operator.add]
    user_query: str
    flight_results: str
    hotel_results: str
    itinerary: str
    llm_calls: int
    plan: list[str]
    current_step: int


class PlannerOutput(BaseModel):
    plan: list[str]

planner_llm = llm.with_structured_output(PlannerOutput)

# =========================
# Planner Agent
# =========================

def planner_agent(state: TravelState):

    prompt = f"""
            You are the planner for a travel assistant.

            User request:

            {state["user_query"]}

            Available agents:

            flight_agent
            hotel_agent
            itinerary_agent
            final_agent

            Rules:

            - User wants only flights
            → ["flight_agent","final_agent"]

            - User wants only hotels
            → ["hotel_agent","final_agent"]

            - User wants complete travel plan
            → ["flight_agent","hotel_agent","itinerary_agent","final_agent"]

            - Always end with final_agent.
            
            """

    result = planner_llm.invoke(prompt)

    return {
        "plan": result.plan,
        "current_step": 0,
        "messages": [
            AIMessage(content=f"Execution Plan: {result.plan}")
        ],
        "llm_calls": state.get("llm_calls", 0) + 1
    }


def plan_router(state: TravelState):
    plan = state["plan"]
    step = state["current_step"]
    if step >= len(plan):
        return END

    return plan[step]
# =========================
# Flight Agent
# =========================

def flight_agent(state: TravelState):
    query = state["user_query"]
    flight_data = search_flights(query)

    return {
        "flight_results": flight_data,
        "current_step": state["current_step"] + 1,
        "messages": [
            AIMessage(content="Flight results fetched.")
        ],
        "llm_calls": state["llm_calls"] + 1
        
    }



# =========================
# Hotel Agent
# =========================

def hotel_agent(state: TravelState):
    query = f"Best hotels for {state['user_query']}"
    hotel_results = tavily_search(query)

    return {
        "hotel_results": hotel_results,
        "current_step": state["current_step"] + 1,
        "messages": [
            AIMessage(content="Hotel information fetched.")
        ],
        "llm_calls": state["llm_calls"] + 1
    }




# =========================
# Itinerary Agent
# =========================

def itinerary_agent(state: TravelState):
    prompt = f"""
        Create a complete travel itinerary.

        User Query:
        {state['user_query']}

        Flight Results:
        {state['flight_results']}

        Hotel Results:
        {state['hotel_results']}

        Make the itinerary practical, budget-aware, and easy to follow.
        """

    response = llm.invoke([
        SystemMessage(content="You are an expert travel planner."),
        HumanMessage(content=prompt)
    ])

    return {
        "itinerary": response.content,
        "current_step": state["current_step"] + 1,
        "messages": [response],
        "llm_calls": state["llm_calls"] + 1
    }



# =========================
# Final Response Agent
# =========================

def final_agent(state: TravelState):
    final_prompt = f"""
        Generate the final travel response for the user.

        User Request:
        {state['user_query']}

        Flights:
        {state['flight_results']}

        Hotels:
        {state['hotel_results']}

        Itinerary:
        {state['itinerary']}

        Format the final answer beautifully using these sections:

        1. Trip Summary
        2. Flight Information
        3. Hotel Suggestions
        4. Day-by-Day Itinerary
        5. Estimated Budget
        6. Final Recommendations

        Important:
        - Be clear and practical.
        - Mention that live flight API may not provide ticket prices if pricing is unavailable.
        - Keep the response useful for real travel planning.
        """

    response = llm.invoke([
        SystemMessage(content="You are a professional AI travel booking assistant."),
        HumanMessage(content=final_prompt)
    ])

    return {
        "current_step": state["current_step"] + 1,
        "messages": [response],
        "llm_calls": state.get("llm_calls", 0) + 1
    }


# =========================
# Build Graph
# =========================

graph = StateGraph(TravelState)

graph.add_node("planner_agent", planner_agent)
graph.add_node("flight_agent", flight_agent)
graph.add_node("hotel_agent", hotel_agent)
graph.add_node("itinerary_agent", itinerary_agent)
graph.add_node("final_agent", final_agent)

graph.add_edge(START, "planner_agent")

graph.add_conditional_edges(
    "planner_agent",
    plan_router,
    {
    "flight_agent": "flight_agent",
    "hotel_agent": "hotel_agent",
    "itinerary_agent": "itinerary_agent",
    "final_agent": "final_agent",
    },)

graph.add_conditional_edges(
    "flight_agent",
    plan_router,
    {
    "flight_agent": "flight_agent",
    "hotel_agent": "hotel_agent",
    "itinerary_agent": "itinerary_agent",
    "final_agent": "final_agent",
    },)

graph.add_conditional_edges(
    "hotel_agent",
    plan_router,
    {
    "flight_agent": "flight_agent",
    "hotel_agent": "hotel_agent",
    "itinerary_agent": "itinerary_agent",
    "final_agent": "final_agent",
    },)

graph.add_conditional_edges(
    "itinerary_agent",
    plan_router,
    {
    "flight_agent": "flight_agent",
    "hotel_agent": "hotel_agent",
    "itinerary_agent": "itinerary_agent",
    "final_agent": "final_agent",
    },)

graph.add_edge("final_agent", END)

# =========================
# MongoDB Checkpointer
# =========================
MONGODB_URI = get_mongodb_uri()

client = MongoClient(MONGODB_URI)

db = client["travel_agent"]

checkpointer = MongoDBSaver(client=client,db_name="travel_agent")

travel_graph = graph.compile(checkpointer=checkpointer)

# =========================
# Function for FastAPI
# =========================

def run_travel_agent(user_input: str, thread_id: str | None = None):
    if not thread_id:
        thread_id = f"user_{uuid.uuid4().hex}"

    config = {
        "configurable": {
            "thread_id": thread_id
        }
    }

    result = travel_graph.invoke(
        {
            "messages":[HumanMessage(content=user_input)],
            "user_query": user_input,
            "flight_results": "",
            "hotel_results": "",
            "itinerary": "",
            "llm_calls": 0,
            "plan": [],
            "current_step": 0,
        },
        config=config
    )

    final_answer = result["messages"][-1].content

    return {
        "thread_id": thread_id,
        "answer": final_answer,
        "flight_results": result.get("flight_results", ""),
        "hotel_results": result.get("hotel_results", ""),
        "itinerary": result.get("itinerary", ""),
        "llm_calls": result.get("llm_calls", 0),
    }
# MULTI AGENT AI SYSTEM 
## AI Travel Planning System using LangGraph

This project is a Real-world Multi Agent ai system build using Langggraph.
uvicorn api:app --reload --port 8000  

# Features:- 
1:-Flight Search Agent
2:-Hotel Search Agent
3:-Itinerary Planning Agent
4:-Final Response Agent
5:-Memory using PostgreSQL
6:Real-time API Integration
7:-ReactJs Web Interface

# Teach Stack
LangGraph
LangChain
Groq
Llama 3.3 70B
PostgreSQL
ReactJs
Tavily API
AviationStack API


# Step 1: Create Python Environment
Open the terminal inside the project folder and run:
	python -m venv langgraph_env3

# Now activate the environment:
	langgraph_env3\Scripts\activate


# Step 2: Install Dependencies
Run the following command:    
	pip install langgraph langchain langchain-openai langchain-groq langchain-community langchain-tavily psycopg[binary] psycopg_pool python-dotenv tavily-python requests streamlit

	pip install -U "psycopg[binary,pool]"  langgraph-checkpoint-postgres



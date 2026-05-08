from typing import Annotated, TypedDict, List
from langgraph.graph import StateGraph, END
from langchain_groq import ChatGroq
from app.core.config import settings

class AgentState(TypedDict):
    messages: List[dict]
    sender: str
    next_agent: str
    context: dict

class BaseAgent:
    def __init__(self, name: str, role: str):
        self.name = name
        self.role = role
        self.llm = ChatGroq(api_key=settings.GROQ_API_KEY, model_name="llama-3.3-70b-versatile")

    async def run(self, state: AgentState):
        # Base logic for agent execution
        pass

# Initialize the Graph
workflow = StateGraph(AgentState)

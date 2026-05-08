from langgraph.graph import StateGraph, END
from .specialized_agents import (
    RevenueBoss, EvolutionAgent, ActiveSecurityAgent,
    HealthWellnessAgent, ResearcherAgent, CodeArchitectAgent
)
from .user_agents import UserProfileAgent, AssistantAgent
from .base import AgentState

# Initialize agents
revenue_boss = RevenueBoss()
evolution = EvolutionAgent()
security = ActiveSecurityAgent()
health = HealthWellnessAgent()
researcher = ResearcherAgent()
architect = CodeArchitectAgent()
user_profile = UserProfileAgent()
assistant = AssistantAgent()

def router(state: AgentState):
    # Logic to decide which agent to go to next based on user intent
    content = state["messages"][-1]["content"].lower()
    if "money" in content or "revenue" in content or "shopify" in content:
        return "revenue_boss"
    if "security" in content or "hack" in content:
        return "security"
    if "code" in content or "fix" in content:
        return "architect"
    if "research" in content:
        return "researcher"
    return "assistant"

def create_jarvis_graph():
    workflow = StateGraph(AgentState)

    # Add nodes
    workflow.add_node("security", security.run)
    workflow.add_node("revenue_boss", revenue_boss.run)
    workflow.add_node("researcher", researcher.run)
    workflow.add_node("architect", architect.run)
    workflow.add_node("evolution", evolution.run)
    workflow.add_node("health", health.run)
    workflow.add_node("user_profile", user_profile.run)
    workflow.add_node("assistant", assistant.run)

    # Dynamic Entry Point via Router
    workflow.set_entry_point("user_profile")

    workflow.add_edge("user_profile", "assistant")

    # Conditional Edges from Assistant
    workflow.add_conditional_edges(
        "assistant",
        router,
        {
            "revenue_boss": "revenue_boss",
            "security": "security",
            "architect": "architect",
            "researcher": "researcher",
            "assistant": END
        }
    )

    # Chaining back to evolution/health
    workflow.add_edge("revenue_boss", "evolution")
    workflow.add_edge("security", "evolution")
    workflow.add_edge("architect", "evolution")
    workflow.add_edge("researcher", "evolution")

    workflow.add_edge("evolution", "health")
    workflow.add_edge("health", END)

    return workflow.compile()

jarvis_brain = create_jarvis_graph()

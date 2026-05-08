from .base import BaseAgent, AgentState

class UserProfileAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            name="UserProfile",
            role="Learning user habits, interests, and characteristics from natural speech."
        )

    async def run(self, state: AgentState):
        prompt = f"Analyze these messages to extract user habits and interests: {state['messages'][-1]['content']}"
        response = await self.llm.ainvoke(prompt)
        state['messages'].append({"role": "assistant", "content": f"Profile Update: {response.content}", "agent": self.name})
        return state

class AssistantAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            name="Assistant",
            role="Personal assistant for scheduling and general tasks."
        )

    async def run(self, state: AgentState):
        prompt = f"Handle user request: {state['messages'][-1]['content']}"
        response = await self.llm.ainvoke(prompt)
        state['messages'].append({"role": "assistant", "content": response.content, "agent": self.name})
        return state

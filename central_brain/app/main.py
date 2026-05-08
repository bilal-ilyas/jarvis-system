from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from app.core.config import settings, decrypt_msg, encrypt_msg
from app.agents.orchestrator import jarvis_brain
import json

app = FastAPI(title=settings.PROJECT_NAME)

class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def send_personal_message(self, message: str, websocket: WebSocket):
        encrypted = encrypt_msg(message)
        await websocket.send_text(encrypted)

    async def broadcast(self, message: str):
        encrypted = encrypt_msg(message)
        for connection in self.active_connections:
            await connection.send_text(encrypted)

manager = ConnectionManager()

@app.get("/")
async def root():
    return {"message": "JARVIS Central Brain is operational."}

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            decrypted_data = decrypt_msg(data)
            message_json = json.loads(decrypted_data)

            user_input = message_json.get("text", "")

            initial_state = {
                "messages": [{"role": "user", "content": user_input}],
                "sender": "user",
                "next_agent": "",
                "context": message_json.get("context", {})
            }

            final_state = await jarvis_brain.ainvoke(initial_state)

            responses = [m["content"] for m in final_state["messages"] if m["role"] == "assistant"]
            jarvis_response = "\n\n".join(responses[-3:]) # Last few agent responses

            await manager.send_personal_message(jarvis_response, websocket)

    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception as e:
        print(f"WebSocket Error: {e}")
        manager.disconnect(websocket)

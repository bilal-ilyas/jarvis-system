import asyncio
import websockets
import json
import os
import pyautogui
from cryptography.fernet import Fernet
from dotenv import load_dotenv

load_dotenv()

ENCRYPTION_KEY = os.getenv("ENCRYPTION_KEY")
BACKEND_WS_URL = os.getenv("BACKEND_WS_URL", "ws://localhost:8000/ws")

# Security: Disable fail-safe only if user knows what they are doing
# pyautogui.FAILSAFE = True

cipher_suite = Fernet(ENCRYPTION_KEY.encode()) if ENCRYPTION_KEY else None

def encrypt_message(message: str) -> bytes:
    payload = json.dumps({"text": message})
    return cipher_suite.encrypt(payload.encode())

def decrypt_message(encrypted_message: bytes) -> str:
    return cipher_suite.decrypt(encrypted_message).decode()

async def jarvis_satellite():
    async with websockets.connect(BACKEND_WS_URL) as websocket:
        print("Connected to JARVIS Central Brain")

        while True:
            try:
                response_bytes = await websocket.recv()
                decrypted_response = decrypt_message(response_bytes)
                print(f"JARVIS: {decrypted_response}")

                # Command Parsing Logic
                if "OPEN APP" in decrypted_response.upper():
                    # Simplified: extract app name and press win key
                    pyautogui.press('win')
                    pyautogui.write("Rocket League") # Example
                    pyautogui.press('enter')

                elif "SCREENSHOT" in decrypted_response.upper():
                    pyautogui.screenshot("screenshot.png")
                    print("Screenshot taken.")

            except Exception as e:
                print(f"Error: {e}")
                break

if __name__ == "__main__":
    if not ENCRYPTION_KEY:
        print("Error: ENCRYPTION_KEY not set")
    else:
        asyncio.run(jarvis_satellite())

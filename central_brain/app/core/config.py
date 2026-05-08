import os
from pydantic_settings import BaseSettings
from .crypto_utils import encrypt_message as enc, decrypt_message as dec

class Settings(BaseSettings):
    PROJECT_NAME: str = "JARVIS Central Brain"
    DATABASE_URL: str = "postgresql+asyncpg://jarvis_user:jarvis_password@db:5432/jarvis"
    GROQ_API_KEY: str = os.getenv("GROQ_API_KEY", "")
    ENCRYPTION_KEY: str = os.getenv("ENCRYPTION_KEY", "jarvis-secret-key-32-chars-long!!!")
    MASTER_PASSWORD: str = os.getenv("MASTER_PASSWORD", "default_master_password")

    class Config:
        env_file = ".env"

settings = Settings()

def encrypt_msg(message: str) -> str:
    return enc(message, settings.ENCRYPTION_KEY)

def decrypt_msg(encrypted_b64: str) -> str:
    return dec(encrypted_b64, settings.ENCRYPTION_KEY)

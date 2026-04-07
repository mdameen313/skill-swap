from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    supabase_url: str = ""
    supabase_service_key: str = ""
    gemini_api_key: str = ""
    frontend_url: str = "http://localhost:5173"

    class Config:
        env_file = "backend/.env"
        env_file_encoding = "utf-8"


@lru_cache()
def get_settings():
    return Settings()

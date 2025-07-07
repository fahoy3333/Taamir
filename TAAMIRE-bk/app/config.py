import os
from dotenv import load_dotenv
from pydantic_settings import BaseSettings
from pydantic import Field, ValidationError
import logging

logger = logging.getLogger(__name__)

env_path = os.path.join(os.path.dirname(__file__), "../.env")
load_dotenv(dotenv_path=env_path)

class Settings(BaseSettings):
    MONGO_URI: str = Field(..., env="MONGO_URI")
    DB_NAME: str = Field("Taamire-db", env="DB_NAME")

    JWT_SECRET: str = Field(..., env="JWT_SECRET")
    JWT_ALGORITHM: str = Field("HS256", env="JWT_ALGORITHM")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(60, env="ACCESS_TOKEN_EXPIRE_MINUTES")  # Increase to 60 minutes
    REFRESH_TOKEN_EXPIRE_MINUTES: int = Field(43200, env="REFRESH_TOKEN_EXPIRE_MINUTES")  # Keep as 30 days

    FRONTEND_ORIGIN: str = Field(..., env="FRONTEND_ORIGIN")

    TWILIO_ACCOUNT_SID: str = Field(..., env="TWILIO_ACCOUNT_SID")
    TWILIO_AUTH_TOKEN: str = Field(..., env="TWILIO_AUTH_TOKEN")
    TWILIO_PHONE_NUMBER: str = Field(..., env="TWILIO_PHONE_NUMBER")
    TWILIO_VERIFY_SID: str = Field(..., env="TWILIO_VERIFY_SID")
    TWILIO_SERVICE_SID: str = Field(..., env="TWILIO_SERVICE_SID")

    class Config:
        env_file = ".env"
        extra = "ignore"

try:
    settings = Settings()
    logger.info("✅ Configuration loaded successfully.")
except ValidationError as e:
    logger.error("❌ Configuration Error: Missing or invalid environment variables.")
    logger.error(e)
    raise SystemExit(1)

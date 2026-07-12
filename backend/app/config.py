from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    APP_NAME: str = "WoodCraft CRM"
    ENV: str = "development"
    SECRET_KEY: str = "dev_secret_change_me"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440

    DATABASE_URL: str = "sqlite:///./woodcraft.db"

    LLM_PROVIDER: str = "openrouter"
    OPENROUTER_API_KEY: str = ""
    GEMINI_API_KEY: str = ""
    LLM_MODEL: str = "openrouter/auto"

    GOOGLE_MAPS_API_KEY: str = ""

    SERVICE_AREA_CENTER_LAT: float = 13.1358
    SERVICE_AREA_CENTER_LNG: float = 77.6431
    SERVICE_AREA_RADIUS_KM: float = 25.0

    TWILIO_ACCOUNT_SID: str = ""
    TWILIO_AUTH_TOKEN: str = ""
    TWILIO_PHONE_NUMBER: str = ""
    VAPI_API_KEY: str = ""
    VAPI_ASSISTANT_ID: str = ""

    WHATSAPP_CLOUD_API_TOKEN: str = ""
    WHATSAPP_PHONE_NUMBER_ID: str = ""
    WHATSAPP_OWNER_NUMBER: str = ""

    DAILY_SUMMARY_HOUR: int = 20
    DAILY_SUMMARY_MINUTE: int = 0


settings = Settings()

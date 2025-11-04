from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    # API Key ini bersifat opsional. Jika tidak ada di .env, nilainya akan None.
    GOOGLE_API_KEY: str | None = None
    
    # --- TAMBAHKAN DEKLARASI BARU DI SINI ---
    TAVILY_API_KEY: str | None = None

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

settings = Settings()

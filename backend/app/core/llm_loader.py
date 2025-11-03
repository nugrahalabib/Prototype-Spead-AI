from langchain_openai import ChatOpenAI
from langchain_google_genai import ChatGoogleGenerativeAI
from .config import settings

def get_llm():
    """
    Fungsi ini memeriksa API Key dan memutuskan model AI mana yang akan digunakan.
    Prioritas: Gemini. Fallback: LM Studio.
    """
    if settings.GOOGLE_API_KEY:
        print("INFO: Google API Key ditemukan. Menggunakan Gemini AI (gemini-2.5-flash)...")
        return ChatGoogleGenerativeAI(
            model="gemini-2.5-flash", 
            google_api_key=settings.GOOGLE_API_KEY,
            temperature=0.7 
        )
    else:
        print("INFO: Google API Key tidak ditemukan. Beralih ke LM Studio...")
        return ChatOpenAI(
            base_url="http://host.docker.internal:1234/v1", 
            api_key="not-needed"
        )
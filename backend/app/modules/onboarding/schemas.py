# backend/app/modules/onboarding/schemas.py
from pydantic import BaseModel
from typing import Optional # <-- Import Optional

class OnboardingData(BaseModel):
    company_industry: str
    company_size: str
    manual_context: Optional[str] = None # <-- TAMBAHKAN BARIS INI
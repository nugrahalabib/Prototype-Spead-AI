# backend/app/modules/ai_partner/schemas.py
from pydantic import BaseModel
from typing import List, Optional

# Model baru untuk merepresentasikan satu pesan dalam riwayat
class HistoryMessage(BaseModel):
    role: str # 'user' atau 'ai'
    content: str

# Skema permintaan utama, sekarang diperbarui
class AIPartnerRequest(BaseModel):
    message: str
    conversation_id: int # Wajib ada untuk mengetahui chat mana yang aktif
    history: Optional[List[HistoryMessage]] = [] # Opsional, untuk ingatan jangka pendek

# Skema respons tidak berubah
class AIPartnerResponse(BaseModel):
    reply: str
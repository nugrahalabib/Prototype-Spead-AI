# backend/app/modules/templates/schemas.py
from pydantic import BaseModel
from typing import Optional
from .models import TemplateLevel # Import Enum yang kita buat

# Skema dasar untuk data yang diterima dari frontend
class TemplateBase(BaseModel):
    name: str
    description: Optional[str] = None
    category: str
    content: str

# Skema khusus saat membuat template baru
class TemplateCreate(TemplateBase):
    pass

# Skema untuk memperbarui template yang sudah ada
class TemplateUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    content: Optional[str] = None
    level: Optional[TemplateLevel] = None
    submission_status: Optional[str] = None

# Skema lengkap untuk data yang dikirim KEMBALI oleh API
class Template(TemplateBase):
    id: int
    level: TemplateLevel
    submission_status: str
    workspace_id: int
    creator_id: int

    class Config:
        from_attributes = True # Dulu orm_mode = True
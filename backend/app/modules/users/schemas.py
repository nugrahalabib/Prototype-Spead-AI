# backend/app/modules/users/schemas.py
from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional
# Kita butuh skema dari workspaces sekarang
from app.modules.workspaces.schemas import Workspace

# --- SKEMA KONSTITUSI & UPDATE (TETAP SAMA) ---

class AIConstitutionUpdate(BaseModel):
    role_context: Optional[str] = None
    task_action: Optional[str] = None
    format_tone: Optional[str] = None
    constraints: Optional[str] = None

class UserUpdate(BaseModel):
    fullName: Optional[str] = None
    email: Optional[EmailStr] = None
    loginId: Optional[str] = None
    password: Optional[str] = None
    role: Optional[str] = None
    constitution: Optional[AIConstitutionUpdate] = None

class AIConstitutionBase(BaseModel):
    role_context: Optional[str] = None
    task_action: Optional[str] = None
    format_tone: Optional[str] = None
    constraints: Optional[str] = None

class AIConstitutionCreate(AIConstitutionBase):
    pass

class AIConstitution(AIConstitutionBase):
    id: int
    user_id: int

    model_config = ConfigDict(from_attributes=True)

# --- SKEMA USERCREATE & USER (DIROMBAK) ---

# --- SKEMA USERCREATE KITA KEMBALIKAN DI SINI ---
# Skema ini khusus untuk data yang dikirim oleh form Admin "Buat Pengguna Baru"
class UserCreate(BaseModel):
    fullName: str
    email: EmailStr
    loginId: str
    password: str
    role: str = "member"
    constitution: Optional[AIConstitutionCreate] = None
# -----------------------------------------------

# Skema baru untuk registrasi, menggabungkan data user dan workspace
class UserRegistration(BaseModel):
    fullName: str
    email: EmailStr
    companyName: str
    loginId: str
    password: str
    
class User(BaseModel):
    id: int
    email: EmailStr
    fullName: str
    loginId: str
    role: str
    onboarding_completed: bool
    welcome_screen_viewed: bool # <-- Pastikan ini juga ada dari perbaikan kita sebelumnya
    workspace_id: int
    constitution: Optional[AIConstitution] = None

    model_config = ConfigDict(from_attributes=True)

class Token(BaseModel):
    access_token: str
    token_type: str
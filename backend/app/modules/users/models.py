# backend/app/modules/users/models.py

from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.core.database import Base
from app.modules.workspaces.models import Workspace

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    fullName = Column(String, index=True)
    email = Column(String, unique=True, index=True)
    loginId = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    role = Column(String, default="member")
    
    # Kolom untuk status onboarding Admin
    onboarding_completed = Column(Boolean, default=False, nullable=False)
    
    # --- KOLOM BARU UNTUK SAMBUTAN ANGGOTA TIM ---
    welcome_screen_viewed = Column(Boolean, default=False, nullable=False)
    
    # Kolom foreign key ke workspaces
    workspace_id = Column(Integer, ForeignKey("workspaces.id"))

    # Relasi
    workspace = relationship("Workspace", back_populates="users")
    constitution = relationship("AIConstitution", back_populates="user", uselist=False, cascade="all, delete-orphan")

class AIConstitution(Base):
    __tablename__ = "ai_constitutions"

    id = Column(Integer, primary_key=True, index=True)
    role_context = Column(Text, nullable=True)
    task_action = Column(Text, nullable=True)
    format_tone = Column(Text, nullable=True)
    constraints = Column(Text, nullable=True)
    user_id = Column(Integer, ForeignKey("users.id"))

    user = relationship("User", back_populates="constitution")
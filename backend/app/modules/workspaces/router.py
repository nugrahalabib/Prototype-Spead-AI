# backend/app/modules/workspaces/router.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import SessionLocal
from app.modules.users import auth as users_auth, schemas as user_schemas
from . import schemas, services, models

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

workspaces_router = APIRouter(
    prefix="/workspaces",
    tags=["Workspaces"]
)

@workspaces_router.get("/me", response_model=schemas.Workspace)
async def read_current_user_workspace(
    db: Session = Depends(get_db),
    current_user: user_schemas.User = Depends(users_auth.get_current_user)
):
    """
    Mengambil data lengkap workspace milik pengguna yang sedang login.
    """
    workspace = services.get_workspace_by_id(db, workspace_id=current_user.workspace_id)
    if not workspace:
        raise HTTPException(status_code=404, detail="Workspace tidak ditemukan")
    return workspace

@workspaces_router.put("/me/core-context", response_model=schemas.Workspace)
async def update_current_user_workspace_context(
    context_update: schemas.CoreContextUpdate,
    db: Session = Depends(get_db),
    current_user: user_schemas.User = Depends(users_auth.get_current_user)
):
    """
    Memperbarui core_context untuk workspace pengguna yang sedang login.
    """
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Hanya admin yang bisa mengubah konteks inti.")
    
    workspace = services.get_workspace_by_id(db, workspace_id=current_user.workspace_id)
    if not workspace:
        raise HTTPException(status_code=404, detail="Workspace tidak ditemukan")
    
    workspace.core_context = context_update.core_context
    db.commit()
    db.refresh(workspace)
    return workspace
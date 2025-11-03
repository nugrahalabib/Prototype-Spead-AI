# backend/app/modules/workspaces/services.py
from sqlalchemy.orm import Session
from . import models, schemas

# --- FUNGSI BARU UNTUK MENGAMBIL WORKSPACE BERDASARKAN ID ---
def get_workspace_by_id(db: Session, workspace_id: int):
    return db.query(models.Workspace).filter(models.Workspace.id == workspace_id).first()
# --------------------------------------------------------

def create_workspace(db: Session, workspace: schemas.WorkspaceCreate):
    db_workspace = models.Workspace(
        company_name=workspace.company_name,
        company_industry="Belum Diatur", # Default value
        company_size="Belum Diatur" # Default value
    )
    db.add(db_workspace)
    db.commit()
    db.refresh(db_workspace)
    return db_workspace

def update_workspace_details(db: Session, workspace_id: int, details: schemas.WorkspaceOnboardingUpdate):
    db_workspace = db.query(models.Workspace).filter(models.Workspace.id == workspace_id).first()
    if db_workspace:
        db_workspace.company_industry = details.company_industry
        db_workspace.company_size = details.company_size
        # --- PERUBAHAN UTAMA ADA DI SINI ---
        db_workspace.core_context = details.manual_context
        # -----------------------------------
        db.commit()
        db.refresh(db_workspace)
    return db_workspace
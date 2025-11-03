# backend/app/modules/templates/router.py
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import SessionLocal
from app.modules.users import auth as users_auth, schemas as user_schemas
from . import schemas, services

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

templates_router = APIRouter(
    prefix="/templates",
    tags=["Templates"]
)

@templates_router.post("/", response_model=schemas.Template, status_code=status.HTTP_201_CREATED)
async def create_new_template(
    template: schemas.TemplateCreate,
    db: Session = Depends(get_db),
    current_user: user_schemas.User = Depends(users_auth.get_current_user)
):
    """
    Membuat template baru untuk workspace pengguna saat ini.
    """
    return services.create_template(
        db=db, 
        template=template, 
        creator_id=current_user.id,
        workspace_id=current_user.workspace_id
    )

@templates_router.get("/", response_model=List[schemas.Template])
async def read_all_templates_in_workspace(
    db: Session = Depends(get_db),
    current_user: user_schemas.User = Depends(users_auth.get_current_user)
):
    """
    Mengambil semua template dari workspace pengguna saat ini.
    """
    return services.get_templates_by_workspace(db=db, workspace_id=current_user.workspace_id)

@templates_router.get("/{template_id}", response_model=schemas.Template)
async def read_single_template(
    template_id: int,
    db: Session = Depends(get_db),
    current_user: user_schemas.User = Depends(users_auth.get_current_user)
):
    """
    Mengambil satu template spesifik dari workspace pengguna saat ini.
    """
    db_template = services.get_template_by_id(db, template_id=template_id, workspace_id=current_user.workspace_id)
    if db_template is None:
        raise HTTPException(status_code=404, detail="Template tidak ditemukan")
    return db_template

@templates_router.put("/{template_id}", response_model=schemas.Template)
async def update_existing_template(
    template_id: int,
    template_update: schemas.TemplateUpdate,
    db: Session = Depends(get_db),
    current_user: user_schemas.User = Depends(users_auth.get_current_user)
):
    """
    Memperbarui template yang ada di workspace pengguna saat ini.
    """
    # Di masa depan, kita bisa tambahkan logika: hanya admin atau pembuat yang bisa mengedit.
    db_template = services.update_template(
        db, 
        template_id=template_id, 
        template_update=template_update, 
        workspace_id=current_user.workspace_id
    )
    if db_template is None:
        raise HTTPException(status_code=404, detail="Template tidak ditemukan")
    return db_template

@templates_router.delete("/{template_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_existing_template(
    template_id: int,
    db: Session = Depends(get_db),
    current_user: user_schemas.User = Depends(users_auth.get_current_user)
):
    """
    Menghapus template dari workspace pengguna saat ini.
    """
    # Di masa depan, kita bisa tambahkan logika: hanya admin atau pembuat yang bisa menghapus.
    db_template = services.delete_template(db, template_id=template_id, workspace_id=current_user.workspace_id)
    if not db_template:
        raise HTTPException(status_code=404, detail="Template tidak ditemukan")
    return
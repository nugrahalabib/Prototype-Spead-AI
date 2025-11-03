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

tasks_router = APIRouter(
    prefix="/tasks",
    tags=["Tasks"],
    dependencies=[Depends(users_auth.get_current_user)] # Proteksi semua endpoint di sini
)

@tasks_router.get("/", response_model=List[schemas.Task])
async def read_tasks(
    db: Session = Depends(get_db), 
    current_user: user_schemas.User = Depends(users_auth.get_current_user)
):
    """Mengambil semua tugas milik pengguna yang sedang login."""
    return services.get_tasks_by_owner(db=db, owner_id=current_user.id, workspace_id=current_user.workspace_id)

@tasks_router.post("/", response_model=schemas.Task, status_code=status.HTTP_201_CREATED)
async def create_new_task(
    task: schemas.TaskCreate, 
    db: Session = Depends(get_db), 
    current_user: user_schemas.User = Depends(users_auth.get_current_user)
):
    """Membuat tugas baru."""
    return services.create_task(db=db, task=task, owner_id=current_user.id, workspace_id=current_user.workspace_id)

@tasks_router.patch("/{task_id}", response_model=schemas.Task)
async def update_existing_task(
    task_id: int, 
    task_update: schemas.TaskUpdate,
    db: Session = Depends(get_db), 
    current_user: user_schemas.User = Depends(users_auth.get_current_user)
):
    """Memperbarui tugas (misal: menandai selesai)."""
    updated_task = services.update_task(db=db, task_id=task_id, task_update=task_update, owner_id=current_user.id)
    if not updated_task:
        raise HTTPException(status_code=404, detail="Tugas tidak ditemukan")
    return updated_task

@tasks_router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_existing_task(
    task_id: int, 
    db: Session = Depends(get_db), 
    current_user: user_schemas.User = Depends(users_auth.get_current_user)
):
    """Menghapus tugas."""
    deleted_task = services.delete_task(db=db, task_id=task_id, owner_id=current_user.id)
    if not deleted_task:
        raise HTTPException(status_code=404, detail="Tugas tidak ditemukan")
    return
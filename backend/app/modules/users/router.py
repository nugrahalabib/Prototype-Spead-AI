# backend/app/modules/users/router.py
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from sqlalchemy.orm import joinedload

from app.core.database import SessionLocal
from . import schemas, services, auth, models 

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

router = APIRouter(
    prefix="/users",
    tags=["Users"]
)

@router.post("/register", response_model=schemas.User, status_code=status.HTTP_201_CREATED)
async def register_user_and_workspace(registration_data: schemas.UserRegistration, db: Session = Depends(get_db)):
    db_user_by_email = services.get_user_by_email(db, email=registration_data.email)
    if db_user_by_email:
        raise HTTPException(status_code=400, detail="Email sudah terdaftar")
    
    db_user_by_login_id = services.get_user_by_login_id(db, login_id=registration_data.loginId)
    if db_user_by_login_id:
        raise HTTPException(status_code=400, detail="ID Login sudah digunakan")

    return services.create_workspace_and_admin(db=db, registration_data=registration_data)

@router.post("/token", response_model=schemas.Token)
async def login_for_access_token(
    form_data: OAuth2PasswordRequestForm = Depends(), 
    db: Session = Depends(get_db)
):
    user = services.get_user_by_login_id(db, login_id=form_data.username)
    if not user or not auth.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="ID Login atau password salah",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token = auth.create_access_token(
        data={"sub": user.loginId}
    )
    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/me", response_model=schemas.User)
async def read_users_me(current_user: schemas.User = Depends(auth.get_current_user)):
    return current_user

# --- ENDPOINT BARU UNTUK MENANDAI SAMBUTAN DILIHAT ---
@router.post("/viewed-welcome", response_model=schemas.User)
async def mark_welcome_viewed_endpoint(
    db: Session = Depends(get_db),
    current_user: schemas.User = Depends(auth.get_current_user)
):
    updated_user = services.mark_welcome_as_viewed(db=db, user_id=current_user.id)
    if not updated_user:
        raise HTTPException(status_code=404, detail="Pengguna tidak ditemukan")
    return updated_user
# --------------------------------------------------

# --- PASTIKAN ENDPOINT INI MENGGUNAKAN UserCreate ---
@router.post("/", response_model=schemas.User, status_code=status.HTTP_201_CREATED)
async def create_user_by_admin(
    user_data: schemas.UserCreate, # <-- Menggunakan skema yang sudah kita kembalikan
    db: Session = Depends(get_db),
    current_user: schemas.User = Depends(auth.get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Hanya admin yang bisa menambahkan pengguna baru")

    db_user_by_email = services.get_user_by_email(db, email=user_data.email)
    if db_user_by_email:
        raise HTTPException(status_code=400, detail="Email sudah terdaftar")
    
    db_user_by_login_id = services.get_user_by_login_id(db, login_id=user_data.loginId)
    if db_user_by_login_id:
        raise HTTPException(status_code=400, detail="ID Login sudah digunakan")
    
    return services.create_team_member(db=db, user_data=user_data, admin_user=current_user)
# ---------------------------------------------------

@router.get("/{user_id}", response_model=schemas.User)
async def get_user_by_id(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: schemas.User = Depends(auth.get_current_user)
):
    # ... (isi fungsi ini tetap sama)
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Hanya admin yang bisa melihat detail pengguna")
    user = db.query(models.User).options(joinedload(models.User.constitution)).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail=f"Pengguna dengan ID {user_id} tidak ditemukan")
    return user

@router.put("/{user_id}", response_model=schemas.User)
async def update_user_details(
    user_id: int, 
    user_update: schemas.UserUpdate,
    db: Session = Depends(get_db),
    current_user: schemas.User = Depends(auth.get_current_user)
):
    # ... (isi fungsi ini tetap sama)
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Hanya admin yang bisa mengubah data pengguna")
    updated_user = services.update_user(db=db, user_id=user_id, user_update=user_update)
    if not updated_user:
        raise HTTPException(status_code=404, detail=f"Pengguna dengan ID {user_id} tidak ditemukan")
    return updated_user

@router.get("/", response_model=List[schemas.User])
async def read_users_in_workspace(
    db: Session = Depends(get_db),
    current_user: schemas.User = Depends(auth.get_current_user)
):
    # ... (isi fungsi ini tetap sama)
    users = services.get_users_by_workspace(db=db, workspace_id=current_user.workspace_id) 
    return users

@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: schemas.User = Depends(auth.get_current_user)
):
    # ... (isi fungsi ini tetap sama)
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Hanya admin yang bisa menghapus pengguna")
    if current_user.id == user_id:
        raise HTTPException(status_code=400, detail="Admin tidak bisa menghapus dirinya sendiri")
    user_to_delete = services.delete_user_by_id(db=db, user_id=user_id)
    if not user_to_delete:
        raise HTTPException(status_code=404, detail=f"Pengguna dengan ID {user_id} tidak ditemukan")
    return
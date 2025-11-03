# backend/app/modules/onboarding/router.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import SessionLocal
from app.modules.users import auth as users_auth, schemas as user_schemas, services as user_services
from app.modules.workspaces import services as workspace_services
from . import schemas

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

onboarding_router = APIRouter(
    prefix="/onboarding",
    tags=["Onboarding"]
)

@onboarding_router.post("/complete", response_model=user_schemas.User)
async def complete_onboarding(
    onboarding_data: schemas.OnboardingData,
    db: Session = Depends(get_db),
    current_user: user_schemas.User = Depends(users_auth.get_current_user)
):
    # Langkah 1: Update detail workspace dengan data dari onboarding
    # --- PERUBAHAN UTAMA ADA DI SINI ---
    workspace_services.update_workspace_details(
        db=db, 
        workspace_id=current_user.workspace_id, 
        details=onboarding_data # 'onboarding_data' sekarang sudah berisi 'manual_context'
    )
    # -----------------------------------

    # Langkah 2: Tandai onboarding pengguna sebagai selesai
    updated_user = user_services.mark_onboarding_as_complete(db=db, user_id=current_user.id)

    if not updated_user:
        raise HTTPException(status_code=404, detail="Pengguna tidak ditemukan")

    return updated_user
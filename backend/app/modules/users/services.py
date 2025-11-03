# backend/app/modules/users/services.py
from sqlalchemy.orm import Session, joinedload
from passlib.context import CryptContext
from . import models, schemas
from app.modules.workspaces import services as workspace_services
from app.modules.workspaces import schemas as workspace_schemas

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def get_password_hash(password):
    return pwd_context.hash(password)

def get_user_by_email(db: Session, email: str):
    return db.query(models.User).filter(models.User.email == email).first()

def get_user_by_login_id(db: Session, login_id: str):
    return db.query(models.User).options(joinedload(models.User.constitution)).filter(models.User.loginId == login_id).first()

def get_users_by_workspace(db: Session, workspace_id: int):
    return db.query(models.User).options(joinedload(models.User.constitution)).filter(models.User.workspace_id == workspace_id).all()

def create_workspace_and_admin(db: Session, registration_data: schemas.UserRegistration):
    workspace_create = workspace_schemas.WorkspaceCreate(company_name=registration_data.companyName)
    db_workspace = workspace_services.create_workspace(db=db, workspace=workspace_create)

    hashed_password = get_password_hash(registration_data.password)
    db_user = models.User(
        fullName=registration_data.fullName,
        email=registration_data.email,
        loginId=registration_data.loginId,
        hashed_password=hashed_password,
        role="admin",
        onboarding_completed=False,
        workspace_id=db_workspace.id
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

# --- FUNGSI BARU KHUSUS UNTUK ADMIN MENAMBAHKAN ANGGOTA TIM ---
def create_team_member(db: Session, user_data: schemas.UserCreate, admin_user: schemas.User):
    hashed_password = get_password_hash(user_data.password)
    
    db_user = models.User(
        fullName=user_data.fullName,
        email=user_data.email,
        loginId=user_data.loginId,
        hashed_password=hashed_password,
        role=user_data.role,
        # INTI DARI PERBAIKAN: Gunakan workspace_id dari admin yang membuat
        workspace_id=admin_user.workspace_id 
    )
    db.add(db_user)

    # Buat juga konstitusi AI untuk pengguna baru
    if user_data.constitution:
        db_constitution = models.AIConstitution(
            **user_data.constitution.model_dump(),
            user=db_user
        )
        db.add(db_constitution)

    db.commit()
    db.refresh(db_user)
    return db_user

def update_user(db: Session, user_id: int, user_update: schemas.UserUpdate):
    db_user = db.query(models.User).options(joinedload(models.User.constitution)).filter(models.User.id == user_id).first()
    if not db_user:
        return None
    update_data = user_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        if key != "password" and key != "constitution":
            setattr(db_user, key, value)
    if "password" in update_data and update_data["password"]:
        hashed_password = get_password_hash(update_data["password"])
        db_user.hashed_password = hashed_password
    if "constitution" in update_data and db_user.constitution:
        constitution_data = update_data["constitution"]
        for key, value in constitution_data.items():
            setattr(db_user.constitution, key, value)
    db.commit()
    db.refresh(db_user)
    return db_user

def mark_onboarding_as_complete(db: Session, user_id: int):
    db_user = db.query(models.User).filter(models.User.id == user_id).first()
    if db_user:
        db_user.onboarding_completed = True
        db.commit()
        db.refresh(db_user)
    return db_user

# --- FUNGSI BARU UNTUK MENANDAI SAMBUTAN DILIHAT ---
def mark_welcome_as_viewed(db: Session, user_id: int):
    db_user = db.query(models.User).filter(models.User.id == user_id).first()
    if db_user:
        db_user.welcome_screen_viewed = True
        db.commit()
        db.refresh(db_user)
    return db_user
# --------------------------------------------------

def delete_user_by_id(db: Session, user_id: int):
    user_to_delete = db.query(models.User).filter(models.User.id == user_id).first()
    if user_to_delete:
        db.delete(user_to_delete)
        db.commit()
        return user_to_delete
    return None
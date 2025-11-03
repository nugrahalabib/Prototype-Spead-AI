from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core import database

# Import models
from app.modules.users import models as user_models
from app.modules.documents import models as document_models
from app.modules.tasks import models as task_models
from app.modules.workspaces import models as workspace_models
from app.modules.templates import models as template_models
from app.modules.conversations import models as conversation_models

# Import routers
from app.modules.users import router as users_router
from app.modules.documents import router as documents_router
from app.modules.ai_partner import router as ai_partner_router
from app.modules.builder import router as builder_router
from app.modules.tasks import router as tasks_router
from app.modules.onboarding import router as onboarding_router
from app.modules.templates import router as templates_router
from app.modules.workspaces import router as workspaces_router
# --- TAMBAHKAN IMPORT ROUTER BARU ---
from app.modules.conversations import router as conversations_router


# Perintahkan SQLAlchemy untuk membuat SEMUA tabel berdasarkan semua model yang diimpor
database.Base.metadata.create_all(bind=database.engine)

app = FastAPI(title="Grou AI Backend")

origins = [
    "http://localhost:3000",
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Grou AI backend is running successfully!"}

# Daftarkan semua router
app.include_router(users_router.router)
app.include_router(documents_router.documents_router)
app.include_router(ai_partner_router.ai_partner_router)
app.include_router(builder_router.builder_router)
app.include_router(tasks_router.tasks_router)
app.include_router(onboarding_router.onboarding_router)
app.include_router(templates_router.templates_router)
app.include_router(workspaces_router.workspaces_router)
# --- DAFTARKAN ROUTER BARU DI SINI ---
app.include_router(conversations_router.conversations_router)
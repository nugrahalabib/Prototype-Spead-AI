# Spead AI - AI Work Assistant 🤖

Spead AI adalah aplikasi AI Work Assistant yang powerful dan modular, dirancang untuk meningkatkan produktivitas dengan kemampuan chat AI, manajemen dokumen, dan integrasi RAG (Retrieval-Augmented Generation).

## 🌟 Fitur Utama

- **AI Partner**: Chat dengan AI berbasis Google Gemini
- **Document Management**: Upload dan kelola dokumen (PDF, dll)
- **RAG System**: Chat with your documents menggunakan vector embedding
- **Task Management**: Kelola tasks dan todo lists
- **Workspace Management**: Organisasi project dan workspace
- **Template Builder**: Buat template untuk workflow yang sering digunakan
- **Conversation History**: Simpan dan kelola riwayat percakapan

## 🛠️ Tech Stack

### Backend
- **FastAPI**: Modern Python web framework
- **LangChain**: Framework untuk aplikasi LLM
- **Google Gemini**: Model AI untuk chat dan generation
- **PostgreSQL + pgvector**: Database dengan vector similarity search
- **Sentence Transformers**: Embedding model untuk RAG
- **SQLAlchemy**: ORM untuk database

### Frontend
- **Next.js 14**: React framework dengan App Router
- **Tailwind CSS 4**: Utility-first CSS framework
- **React Icons**: Icon library
- **React Markdown**: Markdown rendering
- **React Quill**: Rich text editor

### Infrastructure
- **Docker & Docker Compose**: Containerization
- **Uvicorn**: ASGI server untuk FastAPI

## 📋 Prerequisites

- Docker Desktop
- Git
- Google API Key (Gemini) - [Dapatkan di sini](https://makersuite.google.com/app/apikey)
- (Optional) Tavily API Key untuk web search features

## 🚀 Quick Start

### 1. Clone Repository

```bash
git clone https://github.com/nugrahalabib/Spead-AI.git
cd Spead-AI
```

### 2. Configure API Keys

Buat file `docker-compose.override.yml` dari template:

```bash
cp docker-compose.override.yml.example docker-compose.override.yml
```

Edit `docker-compose.override.yml` dan masukkan API key Anda:

```yaml
services:
  backend:
    environment:
      - GOOGLE_API_KEY=your_google_api_key_here
      - TAVILY_API_KEY=your_tavily_api_key_here  # Optional
```

### 3. Run dengan Docker Compose

```bash
docker-compose up --build
```

Tunggu hingga semua containers ter-build (pertama kali ~15-20 menit karena download dependencies ML).

### 4. Akses Aplikasi

- **Frontend**: [http://localhost:3000](http://localhost:3000)
- **Backend API**: [http://localhost:8000](http://localhost:8000)
- **API Documentation**: [http://localhost:8000/docs](http://localhost:8000/docs)

## 📚 Dokumentasi

### Project Structure

```
Spead-AI/
├── backend/
│   ├── app/
│   │   ├── core/          # Config, database, LLM loader
│   │   ├── modules/       # Feature modules
│   │   │   ├── ai_partner/
│   │   │   ├── documents/
│   │   │   ├── tasks/
│   │   │   ├── workspaces/
│   │   │   ├── templates/
│   │   │   ├── conversations/
│   │   │   └── users/
│   │   └── main.py        # FastAPI app entry point
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── app/           # Next.js pages (App Router)
│   │   ├── components/    # Reusable components
│   │   ├── context/       # React context
│   │   └── lib/          # Utilities
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml
└── docker-compose.override.yml.example
```

### Backend API Modules

- `/api/users` - User authentication & management
- `/api/documents` - Document upload & management
- `/api/ai-partner` - Chat with AI
- `/api/tasks` - Task management
- `/api/workspaces` - Workspace management
- `/api/templates` - Template builder
- `/api/conversations` - Conversation history
- `/api/builder` - Custom workflow builder
- `/api/onboarding` - User onboarding

### Environment Variables

Backend menggunakan environment variables berikut:

- `GOOGLE_API_KEY` (Required): API key untuk Google Gemini
- `TAVILY_API_KEY` (Optional): API key untuk Tavily web search

## 🔧 Development

### Backend Development

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Frontend Development

```bash
cd frontend
npm install
npm run dev
```

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Restart Services

```bash
docker-compose restart
```

### Stop All Services

```bash
docker-compose down
```

### Rebuild After Code Changes

```bash
docker-compose up --build
```

## 🎯 Usage Examples

### 1. Chat dengan AI

Navigate ke `/ai-partner` dan mulai chat dengan AI assistant.

### 2. Upload Document

1. Pergi ke `/knowledge-hub`
2. Upload PDF atau dokumen lainnya
3. Sistem otomatis akan meng-embed dokumen ke vector database

### 3. Chat with Documents

1. Upload dokumen terlebih dahulu
2. Pergi ke `/docs-assistant`
3. Tanyakan pertanyaan tentang dokumen Anda

### 4. Manage Tasks

Navigate ke `/planner` untuk membuat dan mengelola tasks.

## 🐛 Troubleshooting

### Container gagal start

```bash
docker-compose down -v
docker-compose up --build
```

### Backend tidak bisa connect ke database

Tunggu beberapa detik hingga PostgreSQL selesai initialize, lalu restart backend:

```bash
docker-compose restart backend
```

### Frontend tidak bisa connect ke backend

Periksa apakah backend sudah running:

```bash
curl http://localhost:8000
```

Expected response: `{"message": "Grou AI backend is running successfully!"}`

## 📝 License

MIT License - lihat file LICENSE untuk detail

## 👨‍💻 Author

**Nugraha Labib**
- GitHub: [@nugrahalabib](https://github.com/nugrahalabib)

## 🙏 Acknowledgments

- Google Gemini untuk AI capabilities
- LangChain untuk LLM framework
- Next.js dan FastAPI communities
- pgvector untuk vector similarity search

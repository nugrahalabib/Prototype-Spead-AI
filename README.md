<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/banner-dark.svg"><img src="docs/readme/banner-light.svg" width="100%" alt="Spead AI Prototype. The first prototype of Spead AI: an AI work assistant that knows the company, its documents and the user."></picture>

<p align="center"><a href="#getting-started">Getting started</a> · <a href="https://github.com/nugrahalabib">More of my work</a> · <a href="https://nugrahalabib.com">nugrahalabib.com</a></p>

## Overview

This repository is the first prototype of Spead AI, an AI work assistant for companies. An admin sets up the company workspace, staff chat with an AI Partner, ask questions over approved PDF documents, and draft new documents from templates, internal sources and optional web research. The working name in the code and the interface was Grou AI.

A general chatbot does not know a company's vision, its internal documents or the role of the person asking. The prototype tests one answer to that: keep the company profile and the approved documents in PostgreSQL with pgvector, and build every prompt from that context plus the user's own role and limits. Admins decide which documents the AI may use.

It runs as one Docker Compose stack: a Next.js frontend, a FastAPI backend and PostgreSQL with pgvector, with embeddings computed locally. The Spead AI product that followed lives at spead.ai and is a separate codebase; this repository stays public as the 2025 starting point.

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/features-dark.svg"><img src="docs/readme/features-light.svg" width="100%" alt="What Spead AI Prototype does: AI Partner chat, Docs Assistant, Knowledge Hub with approval, Document Builder, AI persona per user, Memory with a switch, Templates, Guided onboarding."></picture>

## Why it exists

This is the first prototype of Spead AI, built by Nugraha Labib Mujaddid in November and December 2025. It is an AI work assistant for one company: an admin sets up the workspace, adds the team and approves documents, and every staff member gets an AI Partner that knows the company profile, the approved documents and their own role. It also answers questions over the company's PDFs and drafts new documents from templates and sources. The prototype was where the core ideas of Spead AI were first tried out; the product itself lives at spead.ai today.

Staff who use a general chatbot at work have to explain the company, the policy and their own job every time, and the answer still ignores internal documents. Pasting internal documents into a public tool also gives the company no say over what the AI reads.

The prototype tests a different set-up: the company profile and core context are stored once on the workspace, documents go into a knowledge base only after an admin approves them, and each person has a profile with their role, tasks, tone and limits. The backend builds every prompt from those parts, so the same question gets an answer that fits the company and the person asking.

| Who | What they do with it |
| --- | --- |
| **Admin** | Registers the company, completes onboarding with industry, size and core context, adds team members with their AI profile, and approves or rejects uploaded documents. |
| **Team member** | Chats with the AI Partner, asks questions over approved documents, drafts documents in the Builder, keeps a task list, and uploads documents for approval. |

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/before-after-dark.svg"><img src="docs/readme/before-after-light.svg" width="100%" alt="Before and after"></picture>

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/journey-dark.svg"><img src="docs/readme/journey-light.svg" width="100%" alt="How it works, step by step"></picture>

## Tour

### 1. Company setup and onboarding

The first account registers the company and becomes its admin. A three-step onboarding asks for the admin's job title, the industry and the company size, then for key PDFs or a written core context such as vision, mission and values. That context is stored on the workspace and shown at the top of the Knowledge Hub, where the admin can edit it later.

- Registration creates the workspace and the admin in one step
- Industry and size are chosen from fixed lists
- Key PDFs uploaded here are indexed straight into the knowledge base
- The written core context is added to every AI Partner prompt

<img src="docs/readme/screens/02-onboarding-company.jpg" width="100%" alt="Onboarding step 2: job title, industry and company size for the fictional PT Contoh Nusantara.">

<sub>Onboarding step 2: job title, industry and company size for the fictional PT Contoh Nusantara.</sub>

<p><img src="docs/readme/screens/03-onboarding-context.jpg" width="100%" alt="Onboarding step 3: a key PDF and a written core context become the AI's starting knowledge."></p>

<sub>Onboarding step 3: a key PDF and a written core context become the AI's starting knowledge.</sub>

### 2. Knowledge Hub and approval

The Knowledge Hub holds the company's core context and its documents. Files uploaded by an admin are approved at once; files from team members wait in a pending tab. Only approved documents are searched when the AI answers.

- Approved and pending documents in separate tabs, with uploader and date
- Approve or reject a pending file in one click
- Admins can delete a document and its indexed chunks
- The core context card can be edited at any time

<img src="docs/readme/screens/01-knowledge-hub.jpg" width="100%" alt="The Knowledge Hub: company core context on top, approved documents below.">

<sub>The Knowledge Hub: company core context on top, approved documents below.</sub>

<p><img src="docs/readme/screens/06-approval-queue.jpg" width="100%" alt="A team member's upload waits in the pending tab until the admin approves or rejects it."></p>

<sub>A team member's upload waits in the pending tab until the admin approves or rejects it.</sub>

### 3. AI Partner and Docs Assistant

AI Partner Studio pairs a free writing canvas with a chat. Each conversation keeps its history, and a switch at the top decides whether the AI may recall the user's other conversations. The Docs Assistant is a second chat that answers only from approved documents and returns the passages it used.

- Conversation list per module, with new and past chats
- Cross-session memory switch per conversation
- Answers use the company context, the user's profile and the closest document passages
- Docs Assistant replies list their source passages and file names

<img src="docs/readme/screens/04-ai-partner-studio.jpg" width="100%" alt="AI Partner Studio: conversation list, a canvas for notes, and the chat with the cross-session memory switch.">

<sub>AI Partner Studio: conversation list, a canvas for notes, and the chat with the cross-session memory switch.</sub>

<p><img src="docs/readme/screens/05-docs-assistant.jpg" width="100%" alt="The Docs Assistant, a chat over the approved documents of the workspace."></p>

<sub>The Docs Assistant, a chat over the approved documents of the workspace.</sub>

### 4. Document Builder

The Builder drafts a Word-style document. The user picks a template or starts blank, describes the document, adds internal sources from the Knowledge Hub and chooses whether to cite. The backend combines the template, the chosen sources and optional web research into one prompt and returns a Markdown draft with numbered citations, which opens in a rich text editor.

- Templates from the workspace library as the starting structure
- Internal sources picked from approved documents
- Web research when a Tavily key is configured
- Citations on or off, in APA, Harvard or MLA style

<img src="docs/readme/screens/07-builder-draft-request.jpg" width="100%" alt="Builder: the Laporan Perjalanan Dinas template is selected and the request is written.">

<sub>Builder: the Laporan Perjalanan Dinas template is selected and the request is written.</sub>

<p><img src="docs/readme/screens/08-builder-citations.jpg" width="100%" alt="The citation menu: switch citations on and choose the style."></p>

<sub>The citation menu: switch citations on and choose the style.</sub>

### 5. Team, personas, templates and tasks

The admin manages the team in one table and gives each member an AI profile: role and context, tasks, format and tone, and limits. Templates are grouped as official, team and personal. A simple planner keeps each user's tasks next to the AI tools.

- Add, edit and delete team members; admins cannot delete themselves
- Four persona fields per user, used in every answer for that user
- Template library with three levels
- Tasks that can be added and ticked off

<img src="docs/readme/screens/09-team-members.jpg" width="100%" alt="User management with fictional team members and their roles.">

<sub>User management with fictional team members and their roles.</sub>

<p><img src="docs/readme/screens/10-ai-persona.jpg" width="49%" alt="A member's AI profile: role and context, tasks, format and tone, and limits."> <img src="docs/readme/screens/11-templates.jpg" width="49%" alt="The template library: official, team and personal templates."></p>

<sub>Left: A member's AI profile: role and context, tasks, format and tone, and limits. · Right: The template library: official, team and personal templates.</sub>

<p><img src="docs/readme/screens/12-planner.jpg" width="100%" alt="The planner with a short task list."></p>

<sub>The planner with a short task list.</sub>

## How it is built

The prototype is three containers in one Docker Compose file: a Next.js 14 frontend with the App Router, a FastAPI backend served by Uvicorn, and PostgreSQL 16 with the pgvector extension. The frontend talks to the backend over REST with a bearer token kept in the browser. The backend has nine feature modules (users, workspaces, onboarding, documents, conversations, AI Partner, builder, templates, tasks) with 36 endpoints in total, and SQLAlchemy creates the tables at start-up.

Retrieval runs inside PostgreSQL. A PDF is read with pypdf, split by LangChain into 1,000 character chunks with 100 characters of overlap, embedded on the CPU with sentence-transformers all-MiniLM-L6-v2 into 384 dimension vectors, and stored next to the app data. Questions are embedded the same way and matched by L2 distance, always filtered to the user's workspace and to approved documents.

Generation goes through LangChain. A single loader returns Gemini 2.5 Flash when a Google API key is set and otherwise an OpenAI-compatible client pointed at a local LM Studio server. The Builder can add web research through Tavily when a Tavily key is present.

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/architecture-dark.svg"><img src="docs/readme/architecture-light.svg" width="100%" alt="How Spead AI Prototype is built."></picture>

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/data-model-dark.svg"><img src="docs/readme/data-model-light.svg" width="100%" alt="Data model"></picture>

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/flow-1-dark.svg"><img src="docs/readme/flow-1-light.svg" width="100%" alt="Adding a document to the knowledge base"></picture>

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/flow-2-dark.svg"><img src="docs/readme/flow-2-light.svg" width="100%" alt="Answering in the AI Partner"></picture>

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/flow-3-dark.svg"><img src="docs/readme/flow-3-light.svg" width="100%" alt="Drafting a document in the Builder"></picture>

### Security

- Passwords are hashed with bcrypt, and API calls use HS256 JWT bearer tokens that expire after 30 minutes.
- Admin actions (adding users, approving and deleting documents, reading the pending list) check the role on the server.
- Document search always filters by workspace and approved status in the SQL query.
- Conversations are read and changed only through queries scoped to the signed-in user.
- CORS allows only the local frontend origin. The JWT secret and database URL are fixed development values in code, so this build is for local use only.

### Decisions

| Decision | Why |
| --- | --- |
| Local embeddings on the CPU | all-MiniLM-L6-v2 runs inside the backend, so indexing costs nothing per document and document text is not sent out just to be indexed. |
| pgvector in the main database | Vectors live next to users and documents, so one database and one query can join, filter by workspace and status, and rank by distance. |
| Approval before retrieval | Anyone can contribute documents, but only what an admin approves can shape an answer. |
| A profile per person | Role context and limits are stored per user and added to every prompt, so the AI can decline topics outside a person's role. |
| Cloud model with a local fallback | One function picks Gemini 2.5 Flash or a local LM Studio model, so the prototype can run without a cloud key. |
| Tables from models, no migrations | SQLAlchemy create_all kept the prototype fast to change; a production build would need migrations. |

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/stack-dark.svg"><img src="docs/readme/stack-light.svg" width="100%" alt="Spead AI Prototype stack."></picture>

### Highlights

- Every AI Partner prompt is assembled in six layers: identity, company context, the top three approved document passages, optional memory from older conversations, the current conversation, and the user's role and limits.
- PDFs are split into 1,000 character chunks with 100 characters of overlap and embedded on the CPU with all-MiniLM-L6-v2, so indexing needs no paid API.
- Document approval is enforced in the queries: search only reads chunks whose document status is approved, so a pending upload can never reach an answer.
- Model choice is one function: Gemini 2.5 Flash when a Google API key is set, otherwise a local LM Studio server through an OpenAI-compatible client.
- App data and vectors share one PostgreSQL database with pgvector, so there is no separate vector store to run.

## Getting started

This is a 2025 prototype for local use. It is not hardened for a server: the JWT secret and the
database URL are fixed development values in the code, and both servers run in development mode.

## Requirements

- Docker Desktop with Docker Compose
- Several GB of free disk: the backend image installs PyTorch and sentence-transformers
- Optional: a Google AI Studio key for Gemini, or [LM Studio](https://lmstudio.ai) running a model
  on port 1234 of the host. Without either, everything except the AI answers works.
- Optional: a Tavily key for web research in the Builder

## Run with Docker Compose

```bash
git clone https://github.com/nugrahalabib/Prototype-Spead-AI.git
cd Prototype-Spead-AI

# Optional: put your keys in an override file (it is git-ignored)
cp docker-compose.override.yml.example docker-compose.override.yml
# then set GOOGLE_API_KEY and, if you have one, TAVILY_API_KEY in that file

docker compose up --build
```

The first build takes a while because the backend installs PyTorch. Then open:

| What | URL |
| --- | --- |
| App | http://localhost:3000 |
| API | http://localhost:8000 |
| API docs (Swagger) | http://localhost:8000/docs |

Register a company on `/register`. The first account is the admin and goes through onboarding;
team members are added by the admin under **Manajemen Pengguna** (user management). The interface
is in Indonesian, and the working name **Grou AI** still appears in the UI and in the container names
(`grou_ai_backend`, `grou_ai_frontend`, `grou_ai_database`).

## Environment variables

| Name | Where | Needed | Purpose |
| --- | --- | --- | --- |
| `GOOGLE_API_KEY` | backend | optional | Use Gemini 2.5 Flash. If empty, the backend calls LM Studio at `host.docker.internal:1234` |
| `TAVILY_API_KEY` | backend | optional | Web research in the Builder |

There is no `DATABASE_URL` variable: the connection string is set in
`backend/app/core/database.py` and points to the `db` service of the Compose file. The frontend calls
the backend at `http://localhost:8000` (set in `frontend/src/lib/axiosInstance.js` and a few pages),
and the backend allows CORS only from `http://localhost:3000`. If you change ports, change those
places too.

## API

FastAPI serves 36 endpoints. The routes have **no** `/api` prefix (an older README said they did):

| Prefix | Module |
| --- | --- |
| `/users` | register, token (login), me, team members and their AI profile |
| `/onboarding` | complete the admin onboarding |
| `/workspaces` | the company workspace and its core context |
| `/documents` | upload, list, pending list, approve, delete, query |
| `/conversations` | chat sessions and messages, memory switch |
| `/ai-partner` | chat answer |
| `/builder` | generate a document draft |
| `/templates` | document templates |
| `/tasks` | planner tasks |

## Known issues

Found while running the prototype again in November 2026:

- `frontend/src/app/(protected)/builder/editor/page.js` imports `html-docx-js`, but `package.json`
  lists `html-to-docx`. The editor page fails to compile until you run `npm install html-docx-js` in
  `frontend/` (or switch the import).
- `backend/requirements.txt` pins only LangChain (`>=0.2,<0.3`). Every other package installs at its
  latest version, so a fresh build differs from the one in 2025. In a build in November 2026 this
  pulled SQLAlchemy 2.1, whose default PostgreSQL driver is psycopg 3, and the backend stopped at
  start-up with `No module named 'psycopg'`. Fix: use `postgresql+psycopg2://` in
  `backend/app/core/database.py`, or pin `sqlalchemy<2.1`.
- `/templates/new` throws `ReferenceError: NAMA_KLIEN is not defined` because the help text writes
  `{{ NAMA_KLIEN }}` inside JSX. Escape it as a string to open the page.
- `eslint-config-next` is 15.5.3 while Next.js is 14.2; `npm run lint` may warn about it.
- The frontend image uses `node:18-alpine`, and both Dockerfiles start dev servers (`next dev`,
  `uvicorn --reload`).
- `get_current_user` sets the workspace id to 1, so the prototype serves one company per database.
- The document search loads the embedding model from `backend/models/all-MiniLM-L6-v2` relative to
  the working directory; if it is not found there, it downloads the model from Hugging Face on start.

## What was run for the screenshots

The screenshots in this README come from a local run on 26 Nov 2026, with no API keys:

1. A copy of the repository without the committed upload, with the frontend and CORS pointed at
   other local ports and a CPU-only PyTorch wheel to keep the image smaller.
2. `docker compose build` and `docker compose up -d` for the three services (PostgreSQL from
   `pgvector/pgvector:pg16`), then the psycopg2 fix above.
3. A fictional company, PT Contoh Nusantara, registered through `/users/register`, onboarding done
   in the browser, team members, templates and tasks added through the API, and three made-up PDFs
   uploaded (two by the admin, one by a member to show the approval queue).

Document upload, local embedding, approval, users, templates, tasks and the memory switch all
worked. AI answers were not tested because no model key or LM Studio server was used.

## Project structure

```
Prototype-Spead-AI/
├── backend/
│   ├── app/
│   │   ├── core/            # settings, database engine, model loader (Gemini or LM Studio)
│   │   ├── modules/         # users, workspaces, onboarding, documents, conversations,
│   │   │                    # ai_partner, builder, templates, tasks (router, schemas, services)
│   │   └── main.py          # FastAPI app, CORS, router registration
│   ├── models/              # all-MiniLM-L6-v2 embedding model (committed)
│   ├── requirements.txt
│   └── Dockerfile           # python:3.11-slim
├── frontend/
│   ├── src/app/(public)/    # login, register
│   ├── src/app/(protected)/ # dashboard, ai-partner, docs-assistant, builder, knowledge-hub,
│   │                        # templates, planner, onboarding, welcome, admin/users
│   ├── src/components/      # sidebar, upload and source modals, history sidebar
│   ├── package.json
│   └── Dockerfile           # node:18-alpine
├── docker-compose.yml       # backend, frontend, db (pgvector/pgvector:pg16)
└── docker-compose.override.yml.example
```

## License

Released under the MIT License. See [LICENSE](LICENSE).

---

<sub>Made by [Nugraha Labib Mujaddid](https://github.com/nugrahalabib) · [nugrahalabib.com](https://nugrahalabib.com) · [nugrahalabib@gmail.com](mailto:nugrahalabib@gmail.com)</sub>

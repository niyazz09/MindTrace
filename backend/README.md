# MindTrace Backend — AI Mental Wellness Companion

MindTrace is a production-ready, context-aware AI Mental Wellness Companion backend built using **FastAPI**, **MongoDB (Motor)**, and **Groq Cloud API (Llama 3 70B)**. It implements clean architecture patterns to deliver lightning-fast daily journal logging, structured mental health analysis, real-time streaming companion chats, and weekly wellbeing reviews.

---

## 🏗️ Architectural Core

The project strictly enforces **Separation of Concerns** using clean, layered design guidelines:
$$\text{HTTP Router} \longrightarrow \text{Business Service} \longrightarrow \text{Persistence Repository} \longrightarrow \text{MongoDB}$$

```mermaid
graph TD
    A[FastAPI Routers] -->|API Payload Validation| B(Services Tier)
    B -->|Domain Entities Translation| C(Repositories Tier)
    C -->|Asynchronous BSON Queries| D[(MongoDB Database)]
    B -->|Background Task Scheduling| E[AI Providers]
    E -->|Structured JSON Parsing| B
```

### Key Pillars
- **Database Decoupling**: Database schemas are mapped to pure Python dataclasses (`app/entities/`) inside the repositories, making the core business logic completely persistence-agnostic.
- **Provider Abstraction**: The application interacts strictly with an abstract `AIProvider` contract interface. Switching from Groq to OpenAI or local models requires zero service refactoring.
- **Non-Blocking Execution**: Heavy LLM reflection queries execute asynchronously using FastAPI `BackgroundTasks`, keeping API check-in responses immediate.
- **Crisis Protection Interceptor**: User chats are intercepted server-side by a regex-based keyword safety scanner before prompting LLM completions. Flagged messages instantly trigger warning events and avoid persisting unsafe transcripts.

---

## 🔄 Sequence Workflow (Check-in to Analytics)

```mermaid
sequenceDiagram
    autonumber
    actor User as Wellbeing Seeker
    participant API as FastAPI Router
    participant Service as Journal Service
    participant Repo as Journal Repository
    participant DB as MongoDB
    participant AI as AI Provider

    User->>API: POST /api/v1/journals/ (Note & Mood)
    API->>Service: create_entry()
    Service->>Repo: create()
    Repo->>DB: INSERT journal document (BSON)
    DB-->>Repo: Saved document ObjectId
    Repo-->>Service: Saved Journal Entry
    Service-->>API: HTTP 201 Created (Pending AI status)
    API-->>User: Immediate response returned

    Note over API, Service: Async Background Task triggers
    API->>Service: analyze_journal()
    Service->>AI: generate_reflection(note, mood)
    AI->>AI: Invoke Llama 3 (JSON Mode)
    AI-->>Service: Structured JSON Response (Warm Reflection + Metrics)
    Service->>Repo: update()
    Repo->>DB: UPDATE journal document (Set ai_reflection, ai_analysis)
```

---

## ⚡ API Endpoints Map

All endpoints require JWT Bearer header authentication, except for health check and auth routing.

| Endpoint | HTTP Method | Auth | Description |
| :--- | :---: | :---: | :--- |
| `/api/v1/auth/register` | `POST` | 🔓 | Register a new account (validates email via `EmailStr`) |
| `/api/v1/auth/login` | `POST` | 🔓 | Log in and return Bearer Access + Refresh JWT tokens |
| `/api/v1/journals/` | `POST` | 🔐 | Create today's journal entry (triggers background AI analysis) |
| `/api/v1/journals/` | `GET` | 🔐 | List past journal logs (supports cursor offset paging) |
| `/api/v1/journals/{id}` | `GET` | 🔐 | Retrieve details of a specific log (enforces user isolation) |
| `/api/v1/journals/{id}` | `DELETE` | 🔐 | Soft-deletes a journal entry (removes from list, preserves raw document) |
| `/api/v1/dashboard/` | `GET` | 🔐 | Aggregate stats (streaks, mood scale, tag trends) |
| `/api/v1/chat/session` | `GET` | 🔐 | Retrieve active companion chat session or create one with personalized greeting |
| `/api/v1/chat/message` | `POST` | 🔐 | Send message and return chunked token stream via Server-Sent Events (SSE) |
| `/api/v1/chat/session` | `DELETE` | 🔐 | Resets active conversation thread context |
| `/api/v1/reports/weekly` | `POST` | 🔐 | Generate or load cached weekly report (caching window: 6 hours) |
| `/api/v1/reports/` | `GET` | 🔐 | List historically generated weekly wellbeing reports |
| `/health` | `GET` | 🔓 | Checks application health and MongoDB connection |

---

## ⚙️ Environment Configurations

Create a local `.env` file in the `backend/` directory matching the following variables:

```ini
# API Settings
API_V1_STR=/api/v1
PROJECT_NAME=MindTrace

# Database Connections
MONGODB_URL=mongodb://localhost:27017/mindtrace
DATABASE_NAME=mindtrace

# Security Constants
SECRET_KEY=generate_a_random_jwt_signing_key_secret_for_production
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# AI Configurations (set to "mock-or-actual-key" for offline development mode)
GROQ_API_KEY=mock-or-actual-key

# CORS Whitelist Settings
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
```

---

## 🚀 Local Installation & Run

1. Clone the repository and navigate to backend folder:
   ```bash
   cd backend
   ```
2. Create and activate virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   .\venv\Scripts\activate
   # On Linux/macOS:
   source venv/bin/activate
   ```
3. Install package dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Run the FastAPI development server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
   Explore interactive API documentation at: `http://localhost:8000/docs`

---

## 🧪 Testing Suite

Tests run against an in-memory database mock (`mongomock-motor`), enabling full test runs without spinning up external database connections or incurring LLM API token costs.

Run the pytest suite:
```bash
python -m pytest -v
```

---

## 🐳 Docker Deployment

Run both the FastAPI server and a local MongoDB instance containerized with Docker Compose:

```bash
docker-compose up --build
```
This binds the FastAPI server to port `8000` and sets up a persistent Mongo volume mapping locally.

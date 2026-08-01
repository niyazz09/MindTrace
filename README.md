

# 🧠 MindTrace

### AI-Powered Emotional Wellbeing Companion

MindTrace helps you log your daily thoughts, surface emotional patterns, and check in with **Trace** — a warm, context-aware AI companion that remembers your history and reflects it back with empathy, not clinical jargon.

[![Backend CI](https://img.shields.io/github/actions/workflow/status/your-org/MindTrace/ci.yml?branch=main&label=backend%20CI)](../../actions)
[![Python](https://img.shields.io/badge/python-3.10%2B-blue)](backend/requirements.txt)
[![Next.js](https://img.shields.io/badge/next.js-14-black)](frontend/package.json)
[![License](https://img.shields.io/badge/license-MIT-lightgrey)](#license)

[Live Demo](#) · [Report a Bug](../../issues) · [Request a Feature](../../issues)



---

## ✨ Overview

MindTrace pairs a guided daily check-in with a persistent AI companion so that emotional patterns don't just get logged — they get *understood*. Every entry is analyzed for mood, tags, and tone, then folded into the context Trace uses in conversation and in weekly summaries.

> **Non-clinical by design.** MindTrace is not a diagnostic or therapy tool. Messages are scanned for crisis language before ever reaching the AI model, and flagged conversations are routed straight to a crisis-intervention response instead of a model-generated reply.

## 🌟 Key Features

| Feature | Description |
|---|---|
| 🗣️ **Guided Check-In** | A conversational wizard where Trace asks guided questions and auto-detects mood (1–5) and wellbeing tags from natural language. |
| 📊 **Interactive Dashboard** | An SVG donut chart visualizing mood distribution, with average score and percentage breakdowns. |
| 🤝 **Trace, the Companion** | A context-aware chatbot that references past entries and explains patterns supportively, without diagnosing. |
| 📄 **Weekly Reports** | AI-generated narrative summaries and insights, exportable as `.txt` files. |
| 🎛️ **Deep Personalization** | Light/dark themes, adjustable typography scale, and configurable AI tone, style, and response length. |
| 🛡️ **Crisis Detection** | Keyword-based safety scanning intercepts high-risk messages before they reach the LLM. |

## 🏗️ Tech Stack

**Frontend** — Next.js 14 (App Router) · React · Tailwind CSS · Framer Motion · Context API for auth & settings state

**Backend** — FastAPI (Python 3.10+) · MongoDB Atlas via Motor (async) · JWT auth with bcrypt · Pydantic-validated schemas

**AI** — Groq Cloud (`llama-3.3-70b-versatile`) for structured JSON completions and streaming chat, with automatic mock-mode fallback for local development

## 📁 Project Structure

```
MindTrace/
├── backend/
│   ├── app/
│   │   ├── ai/           # AI provider abstraction, prompts, schemas
│   │   ├── api/routes/   # FastAPI route handlers
│   │   ├── core/         # config & security (JWT, hashing)
│   │   ├── entities/     # DB models
│   │   ├── repositories/ # Mongo data access layer
│   │   ├── schemas/      # request/response models
│   │   ├── services/     # business logic
│   │   └── utils/        # crisis detection, helpers
│   └── tests/
└── frontend/
    ├── app/               # Next.js App Router pages (chat, dashboard, journal, reports, settings)
    ├── components/        # UI components
    └── lib/               # API client, auth & settings contexts
```

## 🚀 Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+
- A MongoDB Atlas cluster
- A Groq API key ([console.groq.com](https://console.groq.com))

### 1. Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate   # Windows: .\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Create `backend/.env`:

```env
MONGODB_URL="mongodb+srv://..."
DATABASE_NAME="mindtrace"
GROQ_API_KEY="gsk_..."
SECRET_KEY="your-super-secret-jwt-key"
ALLOWED_ORIGINS="http://localhost:3000"
```

```bash
uvicorn app.main:app --reload --port 8000
```

Swagger docs: **http://127.0.0.1:8000/docs**

### 2. Frontend

```bash
cd frontend
npm install
```

Create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL="http://localhost:8000"
```

```bash
npm run dev
```

Open **http://localhost:3000**

## 🧪 Testing

```bash
cd backend
python -m pytest
```

CI runs lint (Ruff) and the full pytest suite against a MongoDB service container on every push/PR to `main`.

## 🛡️ Non-Clinical Disclaimer

MindTrace is **not** a clinical diagnostic tool or a substitute for professional mental health care. Messages indicating crisis, self-harm, or suicidal ideation are automatically flagged and routed to crisis-hotline resources rather than an AI-generated response.

## 🤝 Contributing

Issues and pull requests are welcome. Please open an issue first for significant changes so we can discuss the approach.

## 📄 License

Distributed under the MIT License. See `LICENSE` for details.

---


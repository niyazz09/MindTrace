#  MindTrace

[![Next.js](https://img.shields.io/badge/Next.js-16.2-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?style=flat-square&logo=fastapi)](https://fastapi.tiangolo.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square&logo=mongodb)](https://www.mongodb.com/)
[![Groq](https://img.shields.io/badge/Groq-Llama%203.3-orange?style=flat-square)](https://groq.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.0-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)

**MindTrace** is an intelligent, context-aware daily journaling and emotional reflection platform. It empowers users to log their day-to-day experiences, dynamically maps their emotional states, and synthesizes long-term well-being trends. Powered by a context-grounded AI companion (Trace), MindTrace turns passive journaling into active, self-reflective insights.

---

### Project Links

*   **Live Application Demo**: [https://mind-trace-ashy.vercel.app](https://mind-trace-ashy.vercel.app)
*   **GitHub Repository**: [https://github.com/niyazz09/MindTrace](https://github.com/niyazz09/MindTrace)

---

## Overview

Unlike standard diaries or generic, memoryless chatbots, **MindTrace** closes the loop between daily logging, analytical evaluation, and supportive interaction. 

### The Seeker Journey
```
   [ 1. Conversational Journaling ]
                  ↓
       [ 2. Natural Llama NLP ]  ──(Auto-extracts mood 1-5 & tags)
                  ↓
    [ 3. Emotional Analytics Cache ]
                  ↓
       [ 4. Historical Context ] ──(Maintains memory snapshots)
                  ↓
      [ 5. Trace — AI Companion ] ──(Highly empathetic conversational partner)
                  ↓
    [ 6. Dashboard / Weekly Reports ]
```

1.  **Guided Dialogue**: Check in conversational-style or type free-form notes.
2.  **Instant Parsing**: Llama 3 parses emotional metrics, primary emotions, stress levels, energy indices, and wellbeing tags.
3.  **Active Companion**: The personalized companion (Trace) analyzes your longitudinal history to discuss patterns with context-aware memory.
4.  **Long-Term Insights**: View trends on the interactive SVG donut chart dashboard and download weekly analytical reports.

---

## Problem Statement

Traditional mental wellness practices suffer from several core limitations:
*   **Isolated Logging**: Journal entries remain static blocks of text. Connecting notes across weeks manually is tedious.
*   **Pattern Blindness**: Users miss recurring triggers, stress cycles, and correlation dips in sleep or social activity.
*   **Context-Deaf Chatbots**: Generic assistants have no memory of a user's previous days, leading to repetitive or unaligned conversations.
*   **Clunky Manual Inputs**: Manually sliding multiple score bars and checking boxes every day leads to user fatigue.

**MindTrace** addresses these limitations by providing an AI-guided assistant that reads your natural responses, parses metadata automatically, builds an historical context profile, and discusses your wellness patterns empathetically.

---

## Core Features

### 1. Conversational AI Check-in Wizard
*   Instead of tedious sliders and form fields, check in through a guided 3-step conversation.
*   **Quick-Choice Recommendations**: Tap rapid suggested choices (e.g., *"Busy & tired"*) or type custom messages freely.
*   **Auto-Extraction**: When the conversation finishes, the backend parses the dialogue to auto-detect overall mood score (1-5), stress index (1-10), energy level (1-10), and relevant tags.

### 2. Trace — Context-Grounded AI Companion
*   Rebranded as **Trace**, she serves as an empathetic, active conversational companion.
*   **Memory Injection**: Automatically pulls the user's latest mood distributions, streak caches, and historical patterns, injecting them as context into system instructions to prevent robotic, generic replies.
*   **Non-Clinical Boundaries**: Empathetic, supportive listener designed to explain patterns rather than diagnose medical conditions.

### 3. Interactive SVG Donut Dashboard
*   Replaced classic linear graphs with an interactive circular SVG donut chart displaying mood scale frequency distributions.
*   Shows active percentages for Excellent, Good, Okay, Low, and Struggling states with the average overall mood score centered dynamically.

### 4. Direct Weekly Reports Exporter
*   Download weekly wellness reports instantly to your local computer as clean `.txt` files (e.g., `mindtrace_weekly_report_2026-07-27_to_2026-08-02.txt`).
*   Includes narrative wellness arcs, positive observations, and specific stress triggers.

### 5. Advanced Settings & Accessibility Controls
*   **Light / Dark Theme toggles** mapping CSS color variables dynamically to document roots.
*   **Reduce Motion toggle** disabling transitions, Framer Motion parameters, and animated SVG elements globally using native CSS overrides.
*   **AI Settings customization**: Tune Trace's dialogue style (empathetic, structured, direct), target response length (short, medium, detailed), and reflection tone (gentle, objective, motivational).

---

## How MindTrace Works

```mermaid
flowchart TD
    User([User Seeker]) -->|Interacts / Chats| Frontend[Next.js Frontend]
    Frontend -->|POST /analyze-text| FastAPI[FastAPI Backend]
    FastAPI -->|Extracts Mood & Tags| Groq[Groq Llama 3.3 API]
    Groq -->|Structured JSON Schema| FastAPI
    FastAPI -->|Create Log / Session| MongoDB[(MongoDB Atlas)]
    MongoDB -->|Grounding Context| Services[Context builder]
    Services -->|Context-Aware Prompts| Frontend
    Frontend -->|Export Request| Downloader[Local File Trigger]
```

---

## Architecture

MindTrace uses a modern multi-layer architecture separating client presentation, API orchestration, database access, and AI processing:

```
[ Frontend: Next.js App Router ]
           ↓
[ API Handler: lib/chat.ts & lib/api.ts ]
           ↓
[ FastAPI Routing Gateway ] ──(Auth Middleware Verification)
           ↓
[ Service Orchestrator: Services Layer ]
           ├── [ Context Snapshot Builder ] ──→ [ Prompt Template Manager ]
           └── [ Repository Layer ] ──→ [ MongoDB Database Driver ]
```

---

## Technology Stack

| Layer | Technology | Purpose | Verified Version |
| :--- | :--- | :--- | :--- |
| **Frontend** | Next.js | Client framework & routing | `16.2.6` (React 19) |
| **Styling** | Tailwind CSS | Modern styling system | `v4.3.3` |
| **Animations**| Framer Motion | Fluid micro-animations & transitions | `12.43.0` |
| **Icons** | Lucide React | Visual layouts & symbols styling | `1.16.0` |
| **Backend** | FastAPI | Async API gateway and routing | `0.115.0` |
| **Web Server**| Uvicorn | High-performance ASGI server | `0.32.0` |
| **Validation**| Pydantic | Typed schemas & validation | `2.9.0` |
| **Database** | MongoDB Atlas | Primary document store | Cloud Hosted |
| **DB Driver** | Motor | Async Python MongoDB client | `3.6.0` |
| **AI Cloud** | Groq Cloud | LLM Inference API engine | `"llama-3.3-70b-versatile"` |

---

## Project Structure

```
MindTrace/
├── frontend/                  # Next.js App Router Frontend
│   ├── app/                   # Page routes (dashboard, journal, chat, reports)
│   ├── components/            # UI components (JournalWizard, card, layout, logo)
│   ├── lib/                   # API clients, contexts, & auth handlers
│   └── public/                # Static assets & illustrations
│
├── backend/                   # FastAPI Python API Backend
│   ├── app/
│   │   ├── ai/                # Groq completions pipeline, prompts, & schemas
│   │   ├── api/               # Router endpoints (auth, journals, chat, reports)
│   │   ├── constants/         # Default model & error constants
│   │   ├── core/              # Security configs & env settings
│   │   ├── db/                # MongoDB Client & Lifespan Session connections
│   │   ├── entities/          # Clean Architecture entity classes
│   │   ├── repositories/      # MongoDB Collection persistence accessors
│   │   ├── schemas/           # Pydantic serialization models
│   │   ├── services/          # Business logic coordinators
│   │   └── utils/             # Helper tools (crisis detection, dates)
│   ├── tests/                 # Async Pytest suites
│   ├── Dockerfile             # Production container definitions
│   ├── docker-compose.yml     # Local compose testing orchestration
│   └── requirements.txt       # Python dependencies list
│
└── README.md                  # Project Documentation
```

---

## API Architecture

All endpoints are prefix-namespaced under `/api/v1/` and require valid Bearer JWT tokens (except authentication routes):

| Method | Endpoint | Purpose | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Register a new user seeker profile | No |
| `POST` | `/api/v1/auth/login` | Login, verify credentials, and issue JWT | No |
| `POST` | `/api/v1/auth/forgot-password`| Send 6-digit reset code to console/email | No |
| `POST` | `/api/v1/auth/reset-password` | Submit code and overwrite password | No |
| `POST` | `/api/v1/journals/` | Save a new journal check-in log | Yes |
| `POST` | `/api/v1/journals/analyze-text`| Empathetically parse text to extract mood & tags | Yes |
| `GET` | `/api/v1/journals/today` | Check if user logged an entry today | Yes |
| `GET` | `/api/v1/chat/session` | Get or create context-aware chat session | Yes |
| `POST` | `/api/v1/chat/message` | Send message and stream SSE token completions | Yes |
| `GET` | `/api/v1/reports/` | Fetch historical weekly wellbeing summaries | Yes |

---

## AI Pipeline

```
[ User check-in conversation ]
              ↓
  [ MongoDB history pull ] ──→ [ Context Snapshot Builder ] 
                                          ↓
                             [ Empathic System Instruction ]
                                          ↓
                         [ Groq Cloud Llama 3.3 API Request ]
                                          ↓
                         [ JSON Parser: app/ai/parser.py ] 
                                          ↓
                      [ Structured Response to Seeker Client ]
```

*   **Context Snapshots**: Instead of pasting massive chat history logs, `build_user_context_summary` compiles a compressed mathematical wellbeing snapshot (including average mood index, logging streaks, and parsed concern points) to feed to the LLM system prompt.
*   **Structured Parsing**: Leverages Pydantic models with Groq's `response_format={"type": "json_object"}` to guarantee exact parsing structure.
*   **Error Fallbacks**: If the Groq connection fails or rate limits trigger, the system gracefully degrades to return localized, warm fallback reflections and greetings.

---

## Authentication & Security

*   **Credential Hashing**: User passwords are securely hashed using `bcrypt` before database insertion.
*   **JWT Handshake**: Implements high-entropy, expiration-tracked JSON Web Tokens for state validation.
*   **SSL Certifi Bundles**: Backend db connections use `certifi.where()` dynamically to resolve local Windows Certificate Store handshake negotiations securely.
*   **Input Sanitization & Limits**: Checks note length boundaries (`MAX_NOTE_LENGTH = 1000`) and validates incoming emails.

---

## Data Model

MindTrace persists four core document schemas in MongoDB:

```mermaid
erDiagram
    USER {
        string id PK
        string email
        string username
        string hashed_password
        object settings
    }
    JOURNAL {
        string id PK
        string user_id FK
        date date
        int mood
        string[] tags
        string note
        string ai_reflection
        object ai_analysis
    }
    CHAT_SESSION {
        string id PK
        string user_id FK
        object context_snapshot
        object[] messages
    }
    WEEKLY_REPORT {
        string id PK
        string user_id FK
        date week_start
        date week_end
        string narrative
        object[] insights
    }
    USER ||--o{ JOURNAL : logs
    USER ||--o{ CHAT_SESSION : opens
    USER ||--o{ WEEKLY_REPORT : receives
```

---

## Environment Variables

Copy the templates and define variables:

### Backend (`backend/.env`)
```env
PROJECT_NAME="MindTrace API"
ENVIRONMENT="development"
MONGODB_URL="mongodb+srv://<username>:<password>@cluster.mongodb.net/?appName=MINDTTRACE"
DATABASE_NAME="MINDTTRACE"
SECRET_KEY="your-jwt-signing-secret-key"
GROQ_API_KEY="gsk_your_groq_cloud_api_key_here"
```

### Frontend (`frontend/.env.local`)
```env
NEXT_PUBLIC_API_URL="http://localhost:8000"
```

---

## Local Development

### 1. Clone Project
```powershell
git clone https://github.com/niyazz09/MindTrace.git
cd MindTrace
```

### 2. Start Backend API
```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
# Run dev server
uvicorn app.main:app --reload --port 8000
```
*API documentation will be running at [http://localhost:8000/docs](http://localhost:8000/docs).*

### 3. Start Next.js Frontend
```powershell
cd ../frontend
npm install
npm run dev
```
*Frontend workspace will be running at [http://localhost:3000](http://localhost:3000).*

---

## Production Deployment

```
[ Seeker Client Browser ]
           ↓ HTTPS Requests
[ Vercel Next.js Edge ]
           ↓ API Calls
[ FastAPI Cloud Host ] ──→ [ MongoDB Atlas (NoSQL Document database) ]
           ↓
[ Groq Cloud (Llama 3.3 Inference API) ]
```

*   **Frontend**: Built and deployed to **Vercel** with Next.js edge caching configurations.
*   **Backend**: Deployed to ASGI hosts mapping environment ports dynamically.
*   **Database**: Uses **MongoDB Atlas** with configured network white-lists.

---

## Testing

Run backend tests using Pytest:
```powershell
cd backend
.\venv\Scripts\python -m pytest
```

---

## Responsible Use & Disclaimer

> [!IMPORTANT]
> **MindTrace is NOT a clinical therapeutic provider or a medical diagnostic tool.**
> *   AI reflections and weekly analyses are designed strictly to support self-reflection and personal journaling.
> *   Do not use the application in place of professional mental health care, counseling, or medical guidance.
> *   In the event of a detected mental health crisis, Trace's built-in Crisis Interceptor will trigger, providing immediate links to official crisis support hotlines.

---

## Contributing

We welcome open-source contributions!
1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/cool-new-feature`.
3. Commit your updates: `git commit -m "Add cool new feature"`.
4. Push to the branch: `git push origin feature/cool-new-feature`.
5. Open a Pull Request.

---

## License

Licensing configurations have not been finalized yet. Developers are welcome to use the repository layout as reference for non-commercial educational portfolio designs.

---

## Support

If you liked the architecture of MindTrace, give the repository a star!

**Author**: [niyazz09](https://github.com/niyazz09)

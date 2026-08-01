<div align="center">

# MindTrace

### AI-Powered Emotional Wellbeing Companion

MindTrace helps users track emotions, identify mood patterns, and receive personalized AI-guided support through meaningful conversations with **Trace**, a context-aware AI companion.

[![Backend CI](https://img.shields.io/github/actions/workflow/status/niyazz09/MindTrace/ci.yml?branch=main&label=Backend%20CI)](../../actions)
[![Python](https://img.shields.io/badge/Python-3.10+-blue)](backend/requirements.txt)
[![Next.js](https://img.shields.io/badge/Next.js-14-black)](frontend/package.json)
[![License](https://img.shields.io/badge/License-MIT-lightgrey)](#license)

</div>

---

## Overview

MindTrace is a full-stack AI-powered emotional wellbeing platform that combines guided journaling, mood tracking, and conversational AI to help users better understand their emotional health.

Every journal entry is analyzed for mood, emotional tone, and wellbeing tags before being incorporated into the long-term context used by **Trace** during future conversations and weekly reports.

> MindTrace is designed for emotional support and self-reflection. It is not a clinical diagnosis or therapy platform.

---



## Demo



---

## Features

| Feature | Description |
|----------|-------------|
| Guided Daily Check-In | Conversational mood logging with automatic emotion analysis |
| AI Companion | Context-aware AI that remembers previous conversations |
| Mood Analytics | Interactive dashboard with emotional trends |
| Weekly Reports | AI-generated summaries and emotional insights |
| Journal | Secure personal journal with mood history |
| Personalization | Theme, typography, and AI response customization |
| Crisis Detection | High-risk messages are intercepted before reaching the AI |

---

## Tech Stack

### Frontend

- Next.js 14
- React
- TypeScript
- Tailwind CSS
- Framer Motion

### Backend

- FastAPI
- Python 3.10+
- MongoDB Atlas
- Motor
- JWT Authentication
- Pydantic

### AI

- Groq Cloud
- Llama 3.3 70B Versatile

---

## Architecture

```
                Next.js Frontend
                       │
                       ▼
                 FastAPI Backend
                       │
          ┌────────────┴────────────┐
          ▼                         ▼
     MongoDB Atlas            Groq LLM API
          │                         │
          └────────────┬────────────┘
                       ▼
              Trace AI Companion
```

---

## Project Structure

```
MindTrace/
│
├── backend/
│   ├── app/
│   │   ├── ai/
│   │   ├── api/
│   │   ├── core/
│   │   ├── entities/
│   │   ├── repositories/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── utils/
│   └── tests/
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── lib/
│   └── public/
│
├── docs/
│   ├── banner.png
│   ├── home.png
│   ├── dashboard.png
│   ├── chat.png
│   ├── journal.png
│   ├── report.png
│   ├── settings.png
│   └── demo.gif
│
├── README.md
└── LICENSE
```

---

## Getting Started

### Prerequisites

- Python 3.10+
- Node.js 18+
- MongoDB Atlas
- Groq API Key

### Clone the Repository

```bash
git clone https://github.com/niyazz09/MindTrace.git

cd MindTrace
```

---

## Backend Setup

```bash
cd backend

python -m venv venv

# Windows
venv\Scripts\activate

# Linux/macOS
source venv/bin/activate

pip install -r requirements.txt
```

Create `.env`

```env
MONGODB_URL=
DATABASE_NAME=
GROQ_API_KEY=
SECRET_KEY=
ALLOWED_ORIGINS=http://localhost:3000
```

Run the server

```bash
uvicorn app.main:app --reload --port 8000
```

Swagger Documentation

```
http://localhost:8000/docs
```

---

## Frontend Setup

```bash
cd frontend

npm install
```

Create `.env.local`

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Start the application

```bash
npm run dev
```

Open

```
http://localhost:3000
```

---

## API Overview

| Method | Endpoint | Description |
|----------|----------|-------------|
| POST | /auth/register | Register a new user |
| POST | /auth/login | Authenticate user |
| GET | /journal | Retrieve journal entries |
| POST | /journal | Create journal entry |
| POST | /chat | Chat with Trace |
| GET | /reports/weekly | Generate weekly report |

---

## Testing

```bash
cd backend

pytest
```

---

## Roadmap

- [x] AI Chat
- [x] Mood Detection
- [x] Journal
- [x] Weekly Reports
- [x] Dashboard
- [ ] Voice Conversations
- [ ] Mobile Application
- [ ] Offline Mode
- [ ] Calendar Integration
- [ ] Smart Notifications

---

## Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a feature branch.

```bash
git checkout -b feature-name
```

3. Commit your changes.

```bash
git commit -m "Add feature"
```

4. Push the branch.

```bash
git push origin feature-name
```

5. Open a Pull Request.

---

## License

This project is licensed under the MIT License.

---

<div align="center">

Built with Next.js, FastAPI, MongoDB Atlas, and Groq Llama 3.3.

Developed by the MindTrace Team.

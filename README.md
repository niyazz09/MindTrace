# MindTrace — AI Emotional Wellbeing Companion

MindTrace is a modern, premium AI-powered mental wellness companion. It is designed to help users log their daily thoughts, identify emotional trends, view patterns through an interactive dashboard, and receive guidance from **Trace**, a personalized AI companion.

---

## 🌟 Key Features

1. **AI-Guided Conversational Check-In**: A conversational wizard where **Trace** asks guided questions, automatically detecting your mood score (1-5) and relevant wellbeing tags from natural responses.
2. **Interactive SVG Donut Dashboard**: A visual representation of mood scale frequency distributions, featuring an average mood score indicator and percentage breakdowns.
3. **Trace — Empathetic Companion**: A responsive, context-aware chatbot capable of referencing past emotional trends and providing supportive, non-clinical explanations of your wellbeing patterns.
4. **Direct Report Exporter**: Download structured weekly narrative summaries, distribution breakdowns, and insights directly as `.txt` files to your computer.
5. **Nuanced System Settings**: Dynamic visual controls including light/dark theme shifts, adjustable typography font scales, and customized AI response length, style, and tone preferences.

---

## 🏗️ Technical Architecture

### Frontend (Next.js App Router)
- **Framework**: Next.js 14 (React)
- **Styling**: Vanilla Tailwind CSS & CSS Variables mapping
- **Animations**: Framer Motion for premium micro-animations
- **State & Auth**: Context API (`lib/auth-context`, `lib/settings-context`)

### Backend (FastAPI API)
- **Framework**: FastAPI (Python 3.10+)
- **Database**: MongoDB Atlas via Motor Async driver
- **AI Integrations**: Groq Cloud utilizing `"llama-3.3-70b-versatile"` for completions, structured parsing with Pydantic schemas.

---

## 🚀 Getting Started

### Prerequisites
- Python 3.10 or higher
- Node.js 18 or higher
- MongoDB Atlas cluster URL

---

### Backend Setup & Run

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   # On Windows (PowerShell):
   .\venv\Scripts\Activate.ps1
   # On macOS/Linux:
   source venv/bin/activate
   ```

3. Install required Python packages:
   ```bash
   pip install -r requirements.txt
   ```

4. Create a `.env` file in the `backend/` root directory:
   ```env
   MONGODB_URL="mongodb+srv://..."
   GROQ_API_KEY="gsk_..."
   JWT_SECRET="your-super-secret-jwt-key"
   ```

5. Launch the FastAPI development server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
   *The interactive Swagger documentation will be available at [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs).*

---

### Frontend Setup & Run

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env.local` file in the `frontend/` root:
   ```env
   NEXT_PUBLIC_API_URL="http://localhost:8000"
   ```

4. Launch the Next.js dev server:
   ```bash
   npm run dev
   ```
   *Open [http://localhost:3000](http://localhost:3000) in your browser to interact with the application.*

---

## 🧪 Testing

Execute Python unit tests (ensuring the virtualenv is active in the `backend` folder):
```bash
python -m pytest
```

---

## 🛡️ Non-Clinical Disclaimer
MindTrace is **not** a clinical diagnostic tool or medical therapy service. In case of crisis, the companion automatically flags intervention protocols pointing users to crisis hotlines.
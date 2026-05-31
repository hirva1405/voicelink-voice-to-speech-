# 🎙️ VoiceInk — Speech-to-Text Application

A full-stack web app that converts spoken audio into text using Deepgram's Nova-2 AI model.
Built with Next.js, Flask, Supabase, and a cinematic space-glass UI.

---

## 📁 Project Structure

```
voiceink/
├── frontend/          # Next.js 14 + Tailwind CSS + Framer Motion
│   ├── app/
│   │   ├── page.tsx           # Landing page
│   │   ├── auth/page.tsx      # Login / Signup
│   │   ├── recorder/page.tsx  # Main recorder
│   │   └── history/page.tsx   # Transcript history
│   ├── components/
│   │   ├── StarField.tsx      # Animated star background
│   │   └── Navbar.tsx
│   ├── lib/
│   │   ├── supabase.ts        # Supabase client
│   │   └── api.ts             # Backend API helpers
│   └── styles/globals.css
│
└── backend/           # Flask (Python)
    ├── app.py                 # Main Flask app
    ├── requirements.txt
    ├── schema.sql             # Supabase DB schema
    └── .env.example
```

---

## 🚀 Setup Guide

### Step 1 — Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. In the SQL editor, paste and run the contents of `backend/schema.sql`.
3. From **Settings → API**, copy:
   - `Project URL` → `SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_KEY`
4. Enable **Email Auth** in Authentication → Providers.

---

### Step 2 — Deepgram

1. Go to [deepgram.com](https://deepgram.com) and create a free account.
2. Create an API key from the dashboard.
3. Copy it as `DEEPGRAM_API_KEY`.

---

### Step 3 — Backend (Flask)

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set environment variables
cp .env.example .env
# Edit .env and fill in your keys

# Run the server
python app.py
# → Runs on http://localhost:5000
```

**Backend `.env`:**
```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key
DEEPGRAM_API_KEY=your-deepgram-key
FRONTEND_URL=http://localhost:3000
```

---

### Step 4 — Frontend (Next.js)

```bash
cd frontend

# Install dependencies
npm install

# Set environment variables
cp .env.local.example .env.local
# Edit .env.local and fill in your keys

# Run dev server
npm run dev
# → Runs on http://localhost:3000
```

**Frontend `.env.local`:**
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_API_URL=http://localhost:5000
```

---

## 🔌 API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/health` | Health check |
| POST | `/transcribe` | Upload audio → get transcript |
| GET | `/transcripts` | List user's transcripts |
| GET | `/transcripts/:id` | Get single transcript |
| DELETE | `/transcripts/:id` | Delete transcript |

All routes (except `/health`) require `Authorization: Bearer <supabase_jwt>`.

---

## 🎨 Pages

| Route | Description |
|-------|-------------|
| `/` | Landing page with cinematic hero |
| `/auth` | Login / Signup |
| `/recorder` | Main recorder with mic button |
| `/history` | Saved transcripts list |

---

## 🚢 Deployment

### Backend → Render

1. Push backend folder to GitHub.
2. Create a new **Web Service** on [render.com](https://render.com).
3. Set build command: `pip install -r requirements.txt`
4. Set start command: `gunicorn app:app --bind 0.0.0.0:$PORT`
5. Add all environment variables.

### Frontend → Vercel

1. Push frontend folder to GitHub.
2. Import project on [vercel.com](https://vercel.com).
3. Set environment variables (including `NEXT_PUBLIC_API_URL` pointing to your Render backend URL).
4. Deploy.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, Tailwind CSS, Framer Motion |
| Backend | Flask, Flask-CORS |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth (JWT) |
| STT API | Deepgram Nova-2 |
| Hosting | Vercel (frontend) + Render (backend) |

---

## 📋 Day-by-Day Plan

This project follows a 14-day development roadmap as documented in the project spec.
Current status: **Days 1-11 complete** (scaffolding → UI → recorder → backend → auth → history → export).

Remaining:
- Day 12: Testing & QA
- Day 13: Deployment
- Day 14: Final polish & demo

# ExamEase

ExamEase is an accessibility-first exam platform designed to help students with dyslexia take tests fairly and confidently. Teachers create accessible tests — manually or by uploading an exam PDF — and students take them in a focused, full-screen environment with assistive tools built in.

## Features

- **Role-based dashboards** — separate experiences for teachers (create and manage tests) and students (take tests), with Firebase Authentication (email/password and Google sign-in).
- **AI question extraction and simplification** — upload an exam PDF and the backend extracts the questions and rewrites them in simpler language, preserving multiple-choice options and marks.
- **Simplify further** — students can ask for an even simpler wording of any single question during the exam, without being given the answer.
- **Accessibility toolbar** in the exam:
  - Text-to-speech read-aloud for questions and individual options, plus read-all
  - Dyslexia-friendly font toggle (OpenDyslexic)
  - Focus mode that dims every question except the active one
  - Adjustable text size
  - Dark / light mode
  - Translation into 19 languages
  - Voice answers for written questions (Web Speech API, where supported)
- **Full-screen exam mode** with a progress indicator and optional time limit.
- **Responsive UI** that works on desktop and mobile, with visible keyboard focus states and touch targets of at least 44px.

## Technology stack

### Frontend

- React 19 + Vite
- React Router
- Firebase Authentication
- PDF.js (`pdfjs-dist`) for in-browser PDF text extraction
- GSAP for landing-page animations
- Lucide React icons
- Vanilla CSS with design tokens (light/dark themes)
- Web Speech API for text-to-speech and voice input

### Backend

- Python + Flask (with Flask-CORS)
- Groq API (`llama-3.3-70b-versatile`) for question extraction/simplification, per-question simplification, and translation
- pdfplumber for server-side PDF text extraction
- python-dotenv for configuration

Tests created in the app are currently stored in the browser's `localStorage`.

## Project structure

```text
examease/
├── backend/
│   ├── app.py              # Flask API: /api/generate, /api/simplify, /api/translate, /health
│   ├── requirements.txt
│   └── .env.example        # Copy to .env and add your Groq API key
├── public/
│   └── favicon.svg
├── src/
│   ├── components/         # AccessibilityToolbar, QuestionCard, ThemeToggle
│   ├── context/            # AuthContext (Firebase)
│   ├── pages/              # Landing, Login, Student/Teacher dashboards, Exam, Completion
│   ├── utils/              # examApi, pdfParser, testStore, ttsHelper
│   ├── firebase.js
│   ├── App.jsx
│   └── index.css           # Design tokens and global styles
├── .env.example            # Optional frontend API base URL
├── index.html
└── package.json
```

## Getting started

You need Node.js, Python 3, a Groq API key, and a Firebase project with Authentication enabled (email/password and/or Google). Put your Firebase web config in `src/firebase.js`.

### 1. Backend (Flask)

```bash
cd backend
python -m venv venv
# Windows: .\venv\Scripts\activate
# macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # then set GROQ_API_KEY in backend/.env
python app.py
```

The API runs on `http://localhost:5000`. Check `http://localhost:5000/health` to confirm it is up.

### 2. Frontend (Vite)

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. By default the frontend calls the backend at `http://localhost:5000`; to use a different backend URL, copy `.env.example` to `.env` and set `VITE_API_BASE_URL`.

## Scripts

| Command           | Description                          |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Start the Vite dev server            |
| `npm run build`   | Build the frontend for production    |
| `npm run preview` | Preview the production build locally |
| `npm run lint`    | Run ESLint                           |

## API endpoints

| Endpoint          | Method | Description                                                        |
| ----------------- | ------ | ------------------------------------------------------------------ |
| `/api/generate`   | POST   | Extract and simplify questions from exam text or an uploaded PDF   |
| `/api/simplify`   | POST   | Rewrite one question in simpler language (does not answer it)      |
| `/api/translate`  | POST   | Translate text into a target language                              |
| `/health`         | GET    | Health check; reports whether the Groq client is configured        |

## Notes

- Never commit real API keys. `backend/.env` is git-ignored; only `backend/.env.example` (with an empty placeholder) belongs in the repo. If a key was ever committed, rotate it.
- Translation falls back to the free MyMemory API in the browser if the backend is unreachable.

# Grokly

Grokly is a full-stack study companion: organize **subjects**, **units**, and **materials** (including PDFs), then chat with an **AI explainer** grounded in your uploads and optional **Google Search**. Notes can be exported as PDFs.

## Stack

| Layer | Technology |
|--------|------------|
| Frontend | React 18, Vite 5, React Router, Tailwind CSS, Axios |
| Backend | FastAPI, Motor (async MongoDB), JWT auth, ReportLab, PyPDF |
| AI | Google Gemini API (`generateContent`) |

## Prerequisites

- **Node.js** 18+ and npm  
- **Python** 3.10+  
- **MongoDB** (e.g. [MongoDB Atlas](https://www.mongodb.com/cloud/atlas))  
- **Google AI Studio** API key for Gemini ([Google AI](https://aistudio.google.com/))

## Quick start

### 1. Clone the repository

```bash
git clone https://github.com/Annie-67/Grokly.git
cd Grokly
```

### 2. Backend (`server/`)

```bash
cd server
python -m venv .venv
.venv\Scripts\activate          # Windows
# source .venv/bin/activate       # macOS / Linux

pip install -r requirements.txt
copy .env.example .env            # Windows — then edit .env
# cp .env.example .env            # macOS / Linux
```

Edit `server/.env` with your real `MONGODB_URI`, `JWT_SECRET`, and `GEMINI_API_KEY`.

Start the API (from `server/`):

```bash
uvicorn main:app --reload --port 8000
```

API base: `http://localhost:8000`  
Health check: `http://localhost:8000/`

### 3. Frontend (`client/`)

```bash
cd client
npm install
npm run dev
```

App: `http://localhost:5173` — Vite proxies `/api` and `/uploads` to port **8000**.

## Environment variables

| Variable | Description |
|----------|-------------|
| `MONGODB_URI` | MongoDB connection string |
| `MONGODB_DB` | Database name (default: `grokly`) |
| `JWT_SECRET` | Secret for signing JWTs |
| `GEMINI_API_KEY` | Google Generative Language API key |
| `GEMINI_MODEL` | Optional. Default: `gemini-2.5-flash` |

**Do not commit `server/.env`.** Use `server/.env.example` as a template only.

## Project layout

```
Grokly/
├── client/          # React + Vite SPA
├── server/          # FastAPI app (main.py, routes/, database.py)
└── README.md
```

## API overview

- `POST /api/auth/signup`, `POST /api/auth/login` — authentication  
- `GET/POST /api/subjects`, units, uploads — course content  
- `POST /api/ai/explain` — Gemini chat with optional materials + Google Search  
- `POST /api/ai/save-note`, `GET /api/ai/notes/{subject_id}` — AI notes (PDF)

## License

This project is provided as-is for educational or personal use unless you add a different license.

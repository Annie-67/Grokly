from pathlib import Path
from dotenv import load_dotenv

# Load server/.env before any route modules read os.getenv at import time.
load_dotenv(Path(__file__).resolve().parent / ".env")

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
import os
from database import connect_db, close_db
from routes import auth, subjects, units, ai_notes

@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_db()
    yield
    await close_db()

app = FastAPI(title="Grokly API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs("uploads", exist_ok=True)
os.makedirs("uploads/books", exist_ok=True)
os.makedirs("uploads/units", exist_ok=True)
os.makedirs("uploads/ai_notes", exist_ok=True)

app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(subjects.router, prefix="/api/subjects", tags=["subjects"])
app.include_router(units.router, prefix="/api/units", tags=["units"])
app.include_router(ai_notes.router, prefix="/api/ai", tags=["ai"])

@app.get("/")
def root():
    return {"message": "Grokly API is running"}

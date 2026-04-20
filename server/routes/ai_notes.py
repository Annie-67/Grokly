from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from datetime import datetime
from typing import List, Optional
from bson import ObjectId
import os, httpx
from routes.auth import get_user
from database import get_db
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from reportlab.lib.enums import TA_LEFT
import re

router = APIRouter()

# gemini-2.0-flash often hits free-tier limit: 0 on the AI Studio quota; 2.5-flash works with the same key.
_GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip() or "gemini-2.5-flash"
GEMINI_URL = f"https://generativelanguage.googleapis.com/v1beta/models/{_GEMINI_MODEL}:generateContent"

def serialize(doc):
    doc["id"] = str(doc["_id"])
    del doc["_id"]
    return doc

class ChatMessage(BaseModel):
    role: str
    content: str

class ExplainRequest(BaseModel):
    subject_id: str
    tagged_unit_ids: List[str] = []
    tagged_book_ids: List[str] = []
    messages: List[ChatMessage]
    use_google_search: bool = False

class SaveNoteRequest(BaseModel):
    subject_id: str
    topic: str
    content: str

def build_personality_prompt(prefs: dict) -> str:
    if not prefs:
        return ""
    style = prefs.get("explanation_style", "simple")
    pace = prefs.get("learning_pace", "quick-overview")
    tone = prefs.get("tone", "friendly")
    field = prefs.get("field_of_study", "general")
    return f"""You are Grokly, a personalised AI study companion. 
The student's profile:
- Field of study: {field}
- Preferred explanation style: {style} (simple = plain language, detailed = thorough, example-heavy = lots of analogies)
- Learning pace: {pace} (quick-overview = concise, deep-dive = comprehensive)
- Tone preference: {tone}
Always match this profile in your explanations. Be genuinely helpful like a smart friend who knows the subject well."""

async def extract_text_from_files(unit_ids: List[str], book_ids: List[str], db) -> str:
    context_parts = []
    for uid in unit_ids:
        try:
            unit = await db.units.find_one({"_id": ObjectId(uid)})
            if unit:
                context_parts.append(f"\n=== Unit: {unit['name']} ===")
                for mat in unit.get("materials", []):
                    filepath = f"uploads/units/{mat['filename']}"
                    if os.path.exists(filepath) and mat["filename"].endswith(".pdf"):
                        try:
                            import pypdf
                            reader = pypdf.PdfReader(filepath)
                            text = " ".join(p.extract_text() or "" for p in reader.pages[:10])
                            context_parts.append(f"[{mat['title']}]: {text[:3000]}")
                        except:
                            pass
                for link in unit.get("links", []):
                    context_parts.append(f"Reference link: {link['title']} - {link['url']}")
        except:
            pass

    subjects_checked = set()
    for bid in book_ids:
        try:
            subject = await db.subjects.find_one({"books.id": bid})
            if subject:
                book = next((b for b in subject.get("books", []) if b["id"] == bid), None)
                if book:
                    context_parts.append(f"\n=== Book: {book['title']} ===")
                    filepath = f"uploads/books/{book['filename']}"
                    if os.path.exists(filepath):
                        try:
                            import pypdf
                            reader = pypdf.PdfReader(filepath)
                            text = " ".join(p.extract_text() or "" for p in reader.pages[:15])
                            context_parts.append(text[:4000])
                        except:
                            pass
        except:
            pass

    return "\n".join(context_parts)

@router.post("/explain")
async def explain(data: ExplainRequest, user=Depends(get_user)):
    api_key = (os.getenv("GEMINI_API_KEY") or "").strip()
    if not api_key:
        raise HTTPException(
            status_code=503,
            detail="AI is not configured: set GEMINI_API_KEY in server/.env",
        )

    db = get_db()
    user_full = await db.users.find_one({"_id": ObjectId(user["id"])})
    prefs = (user_full or {}).get("preferences", {}) or {}

    context_text = await extract_text_from_files(data.tagged_unit_ids, data.tagged_book_ids, db)
    system_prompt = build_personality_prompt(prefs)

    if context_text:
        system_prompt += f"\n\nHere is the study material context to draw from:\n{context_text}\n\nAlways base your explanations on this material first."

    gemini_messages = []
    for msg in data.messages:
        gemini_messages.append({
            "role": "user" if msg.role == "user" else "model",
            "parts": [{"text": msg.content}]
        })

    payload = {
        "system_instruction": {"parts": [{"text": system_prompt}]},
        "contents": gemini_messages,
        "generationConfig": {"temperature": 0.7, "maxOutputTokens": 2048}
    }

    if data.use_google_search:
        payload["tools"] = [{"google_search": {}}]

    async with httpx.AsyncClient(timeout=60) as client:
        response = await client.post(
            f"{GEMINI_URL}?key={api_key}",
            json=payload,
        )
        if response.status_code != 200:
            if response.status_code == 429:
                raise HTTPException(
                    status_code=503,
                    detail="AI quota exceeded or rate limited. Wait a minute or check billing at Google AI Studio.",
                )
            raise HTTPException(
                status_code=502,
                detail=f"Gemini API error ({response.status_code}). {response.text[:2000]}",
            )
        result = response.json()

    try:
        text = result["candidates"][0]["content"]["parts"][0]["text"]
    except (KeyError, IndexError, TypeError):
        raise HTTPException(
            status_code=502,
            detail="Unexpected AI response shape (no text). Try again or shorten the prompt.",
        )
    return {"response": text}

@router.post("/save-note")
async def save_note(data: SaveNoteRequest, user=Depends(get_user)):
    db = get_db()
    subject = await db.subjects.find_one({"_id": ObjectId(data.subject_id), "user_id": user["id"]})
    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")

    safe_name = re.sub(r'[^a-zA-Z0-9_\- ]', '', data.topic).strip().replace(" ", "_")
    filename = f"{safe_name}_{ObjectId()}.pdf"
    filepath = f"uploads/ai_notes/{filename}"

    doc = SimpleDocTemplate(filepath, pagesize=A4,
                            leftMargin=2*cm, rightMargin=2*cm,
                            topMargin=2*cm, bottomMargin=2*cm)
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle('Title', parent=styles['Heading1'],
                                  fontSize=18, textColor=colors.HexColor('#7C3AED'),
                                  spaceAfter=12)
    body_style = ParagraphStyle('Body', parent=styles['Normal'],
                                 fontSize=11, leading=16, spaceAfter=8)
    meta_style = ParagraphStyle('Meta', parent=styles['Normal'],
                                 fontSize=9, textColor=colors.grey, spaceAfter=20)

    story = [
        Paragraph(data.topic, title_style),
        Paragraph(f"Subject: {subject['name']} | Generated by Grokly | {datetime.utcnow().strftime('%B %d, %Y')}", meta_style),
        Spacer(1, 0.3*cm)
    ]

    for line in data.content.split("\n"):
        line = line.strip()
        if not line:
            story.append(Spacer(1, 0.2*cm))
        elif line.startswith("## "):
            story.append(Paragraph(line[3:], styles['Heading2']))
        elif line.startswith("# "):
            story.append(Paragraph(line[2:], styles['Heading1']))
        elif line.startswith("**") and line.endswith("**"):
            story.append(Paragraph(f"<b>{line[2:-2]}</b>", body_style))
        else:
            clean = line.replace("**", "<b>", 1).replace("**", "</b>", 1)
            story.append(Paragraph(clean, body_style))

    doc.build(story)

    note = {
        "subject_id": data.subject_id,
        "user_id": user["id"],
        "topic": data.topic,
        "filename": filename,
        "url": f"/uploads/ai_notes/{filename}",
        "created_at": datetime.utcnow()
    }
    result = await db.ai_notes.insert_one(note)
    note["id"] = str(result.inserted_id)
    del note["_id"]
    return note

@router.get("/notes/{subject_id}")
async def get_notes(subject_id: str, user=Depends(get_user)):
    db = get_db()
    notes = await db.ai_notes.find({"subject_id": subject_id, "user_id": user["id"]}).to_list(100)
    return [serialize(n) for n in notes]

@router.delete("/notes/{note_id}")
async def delete_note(note_id: str, user=Depends(get_user)):
    db = get_db()
    note = await db.ai_notes.find_one({"_id": ObjectId(note_id), "user_id": user["id"]})
    if note:
        try:
            os.remove(f"uploads/ai_notes/{note['filename']}")
        except:
            pass
        await db.ai_notes.delete_one({"_id": ObjectId(note_id)})
    return {"message": "Deleted"}

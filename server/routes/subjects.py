from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from pydantic import BaseModel
from datetime import datetime
from typing import Optional
from bson import ObjectId
import shutil, os
from routes.auth import get_user
from database import get_db

router = APIRouter()

def serialize(doc):
    doc["id"] = str(doc["_id"])
    del doc["_id"]
    return doc

class SubjectCreate(BaseModel):
    name: str
    description: Optional[str] = ""
    syllabus: Optional[str] = ""

@router.get("/")
async def get_subjects(user=Depends(get_user)):
    db = get_db()
    subjects = await db.subjects.find({"user_id": user["id"]}).to_list(100)
    return [serialize(s) for s in subjects]

@router.post("/")
async def create_subject(data: SubjectCreate, user=Depends(get_user)):
    db = get_db()
    subject = {
        "user_id": user["id"],
        "name": data.name,
        "description": data.description,
        "syllabus": data.syllabus,
        "books": [],
        "created_at": datetime.utcnow()
    }
    result = await db.subjects.insert_one(subject)
    subject["id"] = str(result.inserted_id)
    del subject["_id"]
    return subject

@router.get("/{subject_id}")
async def get_subject(subject_id: str, user=Depends(get_user)):
    db = get_db()
    subject = await db.subjects.find_one({"_id": ObjectId(subject_id), "user_id": user["id"]})
    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")
    units = await db.units.find({"subject_id": subject_id}).to_list(100)
    ai_notes = await db.ai_notes.find({"subject_id": subject_id}).to_list(100)
    result = serialize(subject)
    result["units"] = [serialize(u) for u in units]
    result["ai_notes"] = [serialize(n) for n in ai_notes]
    return result

@router.put("/{subject_id}")
async def update_subject(subject_id: str, data: SubjectCreate, user=Depends(get_user)):
    db = get_db()
    await db.subjects.update_one(
        {"_id": ObjectId(subject_id), "user_id": user["id"]},
        {"$set": {"name": data.name, "description": data.description, "syllabus": data.syllabus}}
    )
    return {"message": "Updated"}

@router.delete("/{subject_id}")
async def delete_subject(subject_id: str, user=Depends(get_user)):
    db = get_db()
    await db.subjects.delete_one({"_id": ObjectId(subject_id), "user_id": user["id"]})
    await db.units.delete_many({"subject_id": subject_id})
    await db.ai_notes.delete_many({"subject_id": subject_id})
    return {"message": "Deleted"}

@router.post("/{subject_id}/books")
async def upload_book(
    subject_id: str,
    file: UploadFile = File(...),
    title: str = Form(...),
    user=Depends(get_user)
):
    db = get_db()
    subject = await db.subjects.find_one({"_id": ObjectId(subject_id), "user_id": user["id"]})
    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")
    filename = f"{ObjectId()}_{file.filename}"
    path = f"uploads/books/{filename}"
    with open(path, "wb") as f:
        shutil.copyfileobj(file.file, f)
    book = {"id": str(ObjectId()), "title": title, "filename": filename, "url": f"/uploads/books/{filename}"}
    await db.subjects.update_one(
        {"_id": ObjectId(subject_id)},
        {"$push": {"books": book}}
    )
    return book

@router.delete("/{subject_id}/books/{book_id}")
async def delete_book(subject_id: str, book_id: str, user=Depends(get_user)):
    db = get_db()
    subject = await db.subjects.find_one({"_id": ObjectId(subject_id), "user_id": user["id"]})
    if not subject:
        raise HTTPException(status_code=404, detail="Not found")
    book = next((b for b in subject.get("books", []) if b["id"] == book_id), None)
    if book:
        try:
            os.remove(f"uploads/books/{book['filename']}")
        except:
            pass
    await db.subjects.update_one(
        {"_id": ObjectId(subject_id)},
        {"$pull": {"books": {"id": book_id}}}
    )
    return {"message": "Deleted"}

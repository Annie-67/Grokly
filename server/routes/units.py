from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List
from bson import ObjectId
import shutil, os
from routes.auth import get_user
from database import get_db

router = APIRouter()

def serialize(doc):
    doc["id"] = str(doc["_id"])
    del doc["_id"]
    return doc

class UnitCreate(BaseModel):
    name: str
    subject_id: str
    description: Optional[str] = ""

class LinkAdd(BaseModel):
    title: str
    url: str

@router.post("/")
async def create_unit(data: UnitCreate, user=Depends(get_user)):
    db = get_db()
    unit = {
        "subject_id": data.subject_id,
        "user_id": user["id"],
        "name": data.name,
        "description": data.description,
        "materials": [],
        "links": [],
        "created_at": datetime.utcnow()
    }
    result = await db.units.insert_one(unit)
    unit["id"] = str(result.inserted_id)
    del unit["_id"]
    return unit

@router.get("/{unit_id}")
async def get_unit(unit_id: str, user=Depends(get_user)):
    db = get_db()
    unit = await db.units.find_one({"_id": ObjectId(unit_id), "user_id": user["id"]})
    if not unit:
        raise HTTPException(status_code=404, detail="Unit not found")
    return serialize(unit)

@router.put("/{unit_id}")
async def update_unit(unit_id: str, data: UnitCreate, user=Depends(get_user)):
    db = get_db()
    await db.units.update_one(
        {"_id": ObjectId(unit_id), "user_id": user["id"]},
        {"$set": {"name": data.name, "description": data.description}}
    )
    return {"message": "Updated"}

@router.delete("/{unit_id}")
async def delete_unit(unit_id: str, user=Depends(get_user)):
    db = get_db()
    unit = await db.units.find_one({"_id": ObjectId(unit_id), "user_id": user["id"]})
    if unit:
        for mat in unit.get("materials", []):
            try:
                os.remove(f"uploads/units/{mat['filename']}")
            except:
                pass
    await db.units.delete_one({"_id": ObjectId(unit_id), "user_id": user["id"]})
    return {"message": "Deleted"}

@router.post("/{unit_id}/materials")
async def upload_material(
    unit_id: str,
    file: UploadFile = File(...),
    title: str = Form(...),
    user=Depends(get_user)
):
    db = get_db()
    unit = await db.units.find_one({"_id": ObjectId(unit_id), "user_id": user["id"]})
    if not unit:
        raise HTTPException(status_code=404, detail="Unit not found")
    filename = f"{ObjectId()}_{file.filename}"
    path = f"uploads/units/{filename}"
    with open(path, "wb") as f:
        shutil.copyfileobj(file.file, f)
    material = {
        "id": str(ObjectId()),
        "title": title,
        "filename": filename,
        "url": f"/uploads/units/{filename}",
        "type": file.content_type
    }
    await db.units.update_one(
        {"_id": ObjectId(unit_id)},
        {"$push": {"materials": material}}
    )
    return material

@router.post("/{unit_id}/links")
async def add_link(unit_id: str, data: LinkAdd, user=Depends(get_user)):
    db = get_db()
    unit = await db.units.find_one({"_id": ObjectId(unit_id), "user_id": user["id"]})
    if not unit:
        raise HTTPException(status_code=404, detail="Unit not found")
    link = {"id": str(ObjectId()), "title": data.title, "url": data.url}
    await db.units.update_one(
        {"_id": ObjectId(unit_id)},
        {"$push": {"links": link}}
    )
    return link

@router.delete("/{unit_id}/materials/{material_id}")
async def delete_material(unit_id: str, material_id: str, user=Depends(get_user)):
    db = get_db()
    unit = await db.units.find_one({"_id": ObjectId(unit_id), "user_id": user["id"]})
    if not unit:
        raise HTTPException(status_code=404)
    mat = next((m for m in unit.get("materials", []) if m["id"] == material_id), None)
    if mat:
        try:
            os.remove(f"uploads/units/{mat['filename']}")
        except:
            pass
    await db.units.update_one(
        {"_id": ObjectId(unit_id)},
        {"$pull": {"materials": {"id": material_id}}}
    )
    return {"message": "Deleted"}

@router.delete("/{unit_id}/links/{link_id}")
async def delete_link(unit_id: str, link_id: str, user=Depends(get_user)):
    db = get_db()
    await db.units.update_one(
        {"_id": ObjectId(unit_id), "user_id": user["id"]},
        {"$pull": {"links": {"id": link_id}}}
    )
    return {"message": "Deleted"}

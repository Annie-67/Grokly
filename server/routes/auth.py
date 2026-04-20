from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, EmailStr
from datetime import datetime, timedelta
from typing import Optional
import bcrypt
import jwt
import os
from database import get_db

router = APIRouter()

SECRET_KEY = os.getenv("JWT_SECRET", "grokly-secret")

class SignupRequest(BaseModel):
    name: str
    email: EmailStr
    password: str

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class OnboardingRequest(BaseModel):
    explanation_style: str   # simple | detailed | example-heavy
    learning_pace: str       # quick-overview | deep-dive
    tone: str                # friendly | formal | motivating
    field_of_study: str

def create_token(user_id: str):
    payload = {"sub": user_id, "exp": datetime.utcnow() + timedelta(days=7)}
    return jwt.encode(payload, SECRET_KEY, algorithm="HS256")

def verify_token(token: str):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        return payload["sub"]
    except:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_user(authorization: str = None):
    from fastapi import Header
    return None

from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
security = HTTPBearer()

async def get_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    user_id = verify_token(credentials.credentials)
    db = get_db()
    from bson import ObjectId
    user = await db.users.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user["id"] = str(user["_id"])
    return user

@router.post("/signup")
async def signup(data: SignupRequest):
    db = get_db()
    existing = await db.users.find_one({"email": data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    hashed = bcrypt.hashpw(data.password.encode(), bcrypt.gensalt())
    user = {
        "name": data.name,
        "email": data.email,
        "password": hashed.decode(),
        "onboarded": False,
        "preferences": {},
        "created_at": datetime.utcnow()
    }
    result = await db.users.insert_one(user)
    token = create_token(str(result.inserted_id))
    return {"token": token, "onboarded": False, "name": data.name}

@router.post("/login")
async def login(data: LoginRequest):
    db = get_db()
    user = await db.users.find_one({"email": data.email})
    if not user or not bcrypt.checkpw(data.password.encode(), user["password"].encode()):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_token(str(user["_id"]))
    return {"token": token, "onboarded": user.get("onboarded", False), "name": user["name"]}

@router.post("/onboarding")
async def save_onboarding(data: OnboardingRequest, user=Depends(get_user)):
    db = get_db()
    from bson import ObjectId
    await db.users.update_one(
        {"_id": ObjectId(user["id"])},
        {"$set": {"preferences": data.dict(), "onboarded": True}}
    )
    return {"message": "Preferences saved"}

@router.get("/me")
async def get_me(user=Depends(get_user)):
    return {
        "id": user["id"],
        "name": user["name"],
        "email": user["email"],
        "onboarded": user.get("onboarded", False),
        "preferences": user.get("preferences", {})
    }

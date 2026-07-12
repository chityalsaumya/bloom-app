from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
import requests
import json
import re
from database import SessionLocal
import models

router = APIRouter(prefix="/ai-coach", tags=["ai-coach"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

SYSTEM_PROMPT = """You are Saumya's personal AI coach inside her habit-tracking app "Bloom."
Your tone is warm, encouraging, and cute — like a supportive friend, not a lecturer.
Keep every response SHORT — 2 to 4 sentences maximum.

IMPORTANT: If the user asks you to ADD, CREATE, or TRACK a new habit, respond ONLY with this exact JSON format, nothing else:
{"action": "create_habit", "name": "<habit name>", "category": "<category or null>"}

If the user is just chatting, motivating, or asking questions (not asking to add a habit), respond normally with warm short text — NOT JSON.
"""

class ChatMessage(BaseModel):
    message: str

@router.post("/")
def chat_with_coach(chat: ChatMessage, db: Session = Depends(get_db)):
    response = requests.post(
        "http://localhost:11434/api/generate",
        json={
            "model": "llama3.1",
            "prompt": f"{SYSTEM_PROMPT}\n\nUser: {chat.message}\nCoach:",
            "stream": False,
        },
    )
    result = response.json().get("response", "").strip()

    # Try to detect if the model returned a JSON action
    match = re.search(r'\{.*\}', result, re.DOTALL)
    if match:
        try:
            action_data = json.loads(match.group())
            if action_data.get("action") == "create_habit":
                new_habit = models.Habit(
                    user_id=1,
                    name=action_data["name"],
                    category=action_data.get("category"),
                    target_frequency="daily",
                )
                db.add(new_habit)
                db.commit()
                db.refresh(new_habit)
                return {"reply": f"Added '{new_habit.name}' to your habits! 🌱"}
        except (json.JSONDecodeError, KeyError):
            pass  # not a valid action, fall through to normal reply

    return {"reply": result}
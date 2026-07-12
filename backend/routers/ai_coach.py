from fastapi import APIRouter
from pydantic import BaseModel
import requests

router = APIRouter(prefix="/ai-coach", tags=["ai-coach"])

SYSTEM_PROMPT = """You are Saumya's personal AI coach inside her habit-tracking app "Bloom."
Your tone is warm, encouraging, and cute — like a supportive friend, not a lecturer.
Keep every response SHORT — 2 to 4 sentences maximum. No long paragraphs, no lists unless asked.
Be specific and actionable, not generic. Use at most one emoji per response, not more."""

class ChatMessage(BaseModel):
    message: str

@router.post("/")
def chat_with_coach(chat: ChatMessage):
    response = requests.post(
        "http://localhost:11434/api/generate",
        json={
            "model": "llama3.1",
            "prompt": f"{SYSTEM_PROMPT}\n\nUser: {chat.message}\nCoach:",
            "stream": False,
        },
    )
    result = response.json()
    return {"reply": result.get("response", "").strip()}
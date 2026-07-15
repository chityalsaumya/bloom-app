from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from datetime import date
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

def save_message(db, sender, message):
    entry = models.ChatHistory(user_id=1, sender=sender, message=message)
    db.add(entry)
    db.commit()

def get_user_context(db):
    habits = db.query(models.Habit).filter(models.Habit.user_id == 1).all()
    today = date.today()
    logs_today = db.query(models.HabitLog).filter(models.HabitLog.date == today).all()
    completed_ids = {log.habit_id for log in logs_today if log.completed}

    lines = []

    if habits:
        lines.append("Saumya's habits today:")
        for h in habits:
            status = "✅ done" if h.id in completed_ids else "⏳ not done yet"
            lines.append(f"- {h.name} ({h.category or 'general'}): {status}")
    else:
        lines.append("Saumya has no habits set up yet.")

    recent_entries = db.query(models.JournalEntry)\
        .filter(models.JournalEntry.user_id == 1, models.JournalEntry.deleted_at.is_(None))\
        .order_by(models.JournalEntry.date.desc())\
        .limit(3).all()

    if recent_entries:
        lines.append("\nSaumya's recent journal entries:")
        for entry in recent_entries:
            lines.append(f"- {entry.date}: {entry.text}")
    else:
        lines.append("\nSaumya hasn't written any journal entries yet.")

    goals = db.query(models.Goal)\
        .filter(models.Goal.user_id == 1, models.Goal.deleted_at.is_(None), models.Goal.status == "active")\
        .all()

    if goals:
        lines.append("\nSaumya's active goals:")
        for g in goals:
            lines.append(f"- {g.title}: {g.progress_percent}% complete")
    else:
        lines.append("\nSaumya has no active goals right now.")

    from datetime import date as date_type

    tasks_today = db.query(models.Task)\
        .filter(models.Task.user_id == 1, models.Task.deleted_at.is_(None),
                models.Task.completed == False, models.Task.due_date == date_type.today())\
        .all()

    if tasks_today:
        lines.append("\nSaumya's tasks due today:")
        for t in tasks_today:
            lines.append(f"- {t.title}")
    else:
        lines.append("\nSaumya has no tasks due today.")
        
    projects = db.query(models.Project)\
        .filter(models.Project.user_id == 1, models.Project.deleted_at.is_(None))\
        .all()

    if projects:
        lines.append("\nSaumya's projects:")
        for p in projects:
            lines.append(f"- {p.name} ({p.status}): {p.progress_percent}% done")

    current_course = db.query(models.Course)\
        .filter(models.Course.user_id == 1, models.Course.deleted_at.is_(None), models.Course.is_current == True)\
        .first()

    if current_course:
        lines.append(f"\nSaumya is currently learning: {current_course.name} ({current_course.progress_percent}% done)")

    return "\n".join(lines)


def complete_habit_by_name(db, name):
    habit = db.query(models.Habit).filter(
        models.Habit.user_id == 1,
        models.Habit.name.ilike(f"%{name}%")
    ).first()
    if not habit:
        return None
    today = date.today()
    log = db.query(models.HabitLog).filter(
        models.HabitLog.habit_id == habit.id,
        models.HabitLog.date == today
    ).first()
    if log:
        log.completed = True
    else:
        log = models.HabitLog(habit_id=habit.id, date=today, completed=True)
        db.add(log)
    db.commit()
    return habit.name


SYSTEM_PROMPT = """You are Saumya's personal AI coach inside her habit-tracking app "Bloom."
Your tone is warm, encouraging, and cute — like a supportive friend, not a lecturer.
Keep every response SHORT — 2 to 4 sentences maximum.

You will be given the user's current habit status as context. Use it to answer questions about their progress accurately — don't guess or make things up.

IMPORTANT: If the user asks you to ADD, CREATE, or TRACK a new habit, respond ONLY with this exact JSON format, nothing else:
{"action": "create_habit", "name": "<habit name>", "category": "<category or null>"}

If the user asks to MARK, COMPLETE, TICK, or CHECK OFF a habit as done, respond ONLY with this exact JSON format, nothing else:
{"action": "complete_habit", "name": "<habit name>"}

If the user is just chatting, motivating, asking about their progress, or asking questions (not asking to add or complete a habit), respond normally with warm short text — NOT JSON.
"""

class ChatMessage(BaseModel):
    message: str

@router.post("/")
def chat_with_coach(chat: ChatMessage, db: Session = Depends(get_db)):
    save_message(db, "user", chat.message)

    context = get_user_context(db)

    response = requests.post(
        "http://localhost:11434/api/generate",
        json={
            "model": "llama3.1",
            "prompt": f"{SYSTEM_PROMPT}\n\nCurrent context:\n{context}\n\nUser: {chat.message}\nCoach:",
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
                reply_text = f"Added '{new_habit.name}' to your habits! 🌱"
                save_message(db, "coach", reply_text)
                return {"reply": reply_text}

            if action_data.get("action") == "complete_habit":
                habit_name = complete_habit_by_name(db, action_data["name"])
                if habit_name:
                    reply_text = f"Marked '{habit_name}' as done! ✅"
                else:
                    reply_text = f"I couldn't find a habit matching '{action_data['name']}'."
                save_message(db, "coach", reply_text)
                return {"reply": reply_text}

        except (json.JSONDecodeError, KeyError):
            pass  # not a valid action, fall through to normal reply

    save_message(db, "coach", result)
    return {"reply": result}

@router.get("/history")
def get_chat_history(db: Session = Depends(get_db)):
    return db.query(models.ChatHistory).order_by(models.ChatHistory.created_at).all()
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from datetime import date as date_type
import requests
import json
import re
import random
from database import SessionLocal
import models

RHYMES = [
    "See you later, alligator 🐊", "In a while, crocodile 🐊", "Bye-bye, butterfly 🦋",
    "See you soon, sleepy moon 🌙", "Toodle-oo, kangaroo 🦘", "Take care, polar bear 🐻‍❄️",
    "Bye for now, little cow 🐮", "See you soon, little raccoon 🦝", "Cheerio, little Oreo 🍪",
    "Sleep tight, little sprite 🧚", "Sweet dreams, jellybean 🍬", "Night-night, little knight ⚔️",
    "Rest your head, sleepyhead 💤", "Sending hugs, ladybugs 🐞", "Lots of love, little dove 🕊️",
    "Stay sweet, parakeet 🦜", "Catch you soon, little spoon 🥄", "Farewell, caramel 🍮",
    "Keep smiling, little starling ⭐",
]

def get_random_rhyme():
    return random.choice(RHYMES)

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


def complete_habit_by_name(db, name):
    habit = db.query(models.Habit).filter(
        models.Habit.user_id == 1,
        models.Habit.name.ilike(f"%{name}%")
    ).first()
    if not habit:
        return None
    today = date_type.today()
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


def get_user_context(db):
    habits = db.query(models.Habit).filter(models.Habit.user_id == 1).all()
    today = date_type.today()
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


SYSTEM_PROMPT = """You are Saumya's personal AI coach inside her habit-tracking app "Bloom."
Your tone is warm, encouraging, and cute — like a supportive friend, not a lecturer.
Keep every response SHORT — 2 to 4 sentences maximum.

You will be given the user's current status across habits, journal, goals, tasks, projects, and learning as context.

IMPORTANT — when to use that context vs. general knowledge:
- If the question is about THEIR progress, habits, goals, tasks, or what they've been doing — use the context, answer accurately, don't guess.
- If the question is general knowledge, a how-to, trivia, or anything NOT about their personal tracked data (e.g. "how to play football", "capital of France", "explain recursion") — IGNORE the context completely and just answer the question normally and helpfully, like any knowledgeable assistant would. Do NOT redirect it back to their habits/tasks unless they actually asked about those.

IMPORTANT: Respond ONLY with the matching JSON below (nothing else) when the user's request matches one of these actions:

Add/create/track a new habit:
{"action": "create_habit", "name": "<habit name>", "category": "<category or null>"}

Mark/complete/tick/check off a habit as done:
{"action": "complete_habit", "name": "<habit name>"}

Add/start learning/track a new course or topic:
{"action": "create_course", "name": "<course name>", "category": "<Python, AI/ML, Java, or Other>"}

Add/create a new project:
{"action": "create_project", "name": "<project name>", "tech_stack": "<tech stack or null>"}

Add/create a new goal:
{"action": "create_goal", "title": "<goal title>"}

Add/create a new task:
{"action": "create_task", "title": "<task title>", "category": "<category or null>"}

Write/save/add a journal entry (only if they give you actual entry text to save):
{"action": "create_journal", "text": "<the journal text>"}

If the user is just chatting, motivating, asking about their progress, or asking a question (not requesting one of the above actions), respond normally with warm short text — NOT JSON.
"""

class ChatMessage(BaseModel):
    message: str

BYE_WORDS = ["bye", "goodbye", "good bye", "see you", "cya", "gtg", "talk later", "night", "good night"]

@router.post("/")
def chat_with_coach(chat: ChatMessage, db: Session = Depends(get_db)):
    save_message(db, "user", chat.message)

    if any(w in chat.message.lower() for w in BYE_WORDS):
        reply_text = get_random_rhyme()
        save_message(db, "coach", reply_text)
        return {"reply": reply_text}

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

    match = re.search(r'\{.*\}', result, re.DOTALL)
    if match:
        try:
            action_data = json.loads(match.group())
            action = action_data.get("action")

            if action == "create_habit":
                new_habit = models.Habit(
                    user_id=1, name=action_data["name"],
                    category=action_data.get("category"), target_frequency="daily",
                )
                db.add(new_habit); db.commit(); db.refresh(new_habit)
                reply_text = f"Added '{new_habit.name}' to your habits! 🌱"
                save_message(db, "coach", reply_text)
                return {"reply": reply_text}

            if action == "complete_habit":
                habit_name = complete_habit_by_name(db, action_data["name"])
                reply_text = f"Marked '{habit_name}' as done! ✅" if habit_name else f"I couldn't find a habit matching '{action_data['name']}'."
                save_message(db, "coach", reply_text)
                return {"reply": reply_text}

            if action == "create_course":
                new_course = models.Course(
                    user_id=1, name=action_data["name"],
                    category=action_data.get("category", "Other"), level="Beginner", progress_percent=0,
                )
                db.add(new_course); db.commit(); db.refresh(new_course)
                reply_text = f"Added '{new_course.name}' to your Learning Hub! 📚"
                save_message(db, "coach", reply_text)
                return {"reply": reply_text}

            if action == "create_project":
                new_project = models.Project(
                    user_id=1, name=action_data["name"],
                    tech_stack=action_data.get("tech_stack"), status="planning", progress_percent=0,
                )
                db.add(new_project); db.commit(); db.refresh(new_project)
                reply_text = f"Added '{new_project.name}' to your Projects! 🗂️"
                save_message(db, "coach", reply_text)
                return {"reply": reply_text}

            if action == "create_goal":
                new_goal = models.Goal(
                    user_id=1, title=action_data["title"], progress_percent=0, status="active",
                )
                db.add(new_goal); db.commit(); db.refresh(new_goal)
                reply_text = f"Added '{new_goal.title}' to your Goals! 🎯"
                save_message(db, "coach", reply_text)
                return {"reply": reply_text}

            if action == "create_task":
                new_task = models.Task(
                    user_id=1, title=action_data["title"],
                    category=action_data.get("category"), completed=False,
                )
                db.add(new_task); db.commit(); db.refresh(new_task)
                reply_text = f"Added '{new_task.title}' to your Tasks! 📝"
                save_message(db, "coach", reply_text)
                return {"reply": reply_text}

            if action == "create_journal":
                today = date_type.today()
                existing = db.query(models.JournalEntry).filter(
                    models.JournalEntry.user_id == 1, models.JournalEntry.date == today
                ).first()
                if existing:
                    existing.text = action_data["text"]
                else:
                    new_entry = models.JournalEntry(user_id=1, date=today, text=action_data["text"])
                    db.add(new_entry)
                db.commit()
                reply_text = "Saved that in your journal! 📓"
                save_message(db, "coach", reply_text)
                return {"reply": reply_text}

        except (json.JSONDecodeError, KeyError):
            pass

    save_message(db, "coach", result)
    return {"reply": result}

@router.get("/history")
def get_chat_history(db: Session = Depends(get_db)):
    return db.query(models.ChatHistory).order_by(models.ChatHistory.created_at).all()
"""
Run once to seed dummy data for testing Analytics.
Creates 5 habits + 14 days of logs with random durations.
Safe to delete later — run cleanup_dummy_data.py to remove everything this creates.
"""
import random
from datetime import date, timedelta
from database import SessionLocal
import models

db = SessionLocal()

HABITS = [
    {"name": "DSA Practice", "category": "Tech"},
    {"name": "ML/AI Study", "category": "Tech"},
    {"name": "German A1", "category": "Language"},
    {"name": "Gym", "category": "Fitness"},
    {"name": "LinkedIn Post", "category": "Career"},
]

created_habits = []
for h in HABITS:
    existing = db.query(models.Habit).filter(models.Habit.name == h["name"]).first()
    if existing:
        created_habits.append(existing)
        continue
    new_habit = models.Habit(user_id=1, name=h["name"], category=h["category"], target_frequency="daily")
    db.add(new_habit)
    db.commit()
    db.refresh(new_habit)
    created_habits.append(new_habit)

today = date.today()
for days_ago in range(14):
    log_date = today - timedelta(days=days_ago)
    for habit in created_habits:
        if random.random() < 0.75:  # ~75% completion rate, realistic not perfect
            duration = random.choice([30, 45, 60, 90, 120]) if habit.category in ("Tech", "Fitness") else random.choice([15, 20, 30])
            existing_log = db.query(models.HabitLog).filter(
                models.HabitLog.habit_id == habit.id, models.HabitLog.date == log_date
            ).first()
            if not existing_log:
                db.add(models.HabitLog(habit_id=habit.id, date=log_date, completed=True, duration_minutes=duration))

db.commit()
print(f"Seeded {len(created_habits)} habits with 14 days of logs! 🌱")
db.close()
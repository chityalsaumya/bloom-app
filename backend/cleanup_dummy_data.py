"""
Removes everything seed_dummy_data.py created.
Run this once you're done testing Analytics.
"""
from database import SessionLocal
import models

db = SessionLocal()

DUMMY_HABIT_NAMES = ["DSA Practice", "ML/AI Study", "German A1", "Gym", "LinkedIn Post"]

habits = db.query(models.Habit).filter(models.Habit.name.in_(DUMMY_HABIT_NAMES)).all()
for h in habits:
    db.query(models.HabitLog).filter(models.HabitLog.habit_id == h.id).delete()
    db.delete(h)

db.commit()
print(f"Removed {len(habits)} dummy habits and their logs.")
db.close()
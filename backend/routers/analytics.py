from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import date, timedelta
from database import SessionLocal
import models

router = APIRouter(prefix="/analytics", tags=["analytics"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/weekly-hours")
def weekly_hours(db: Session = Depends(get_db)):
    # last 7 days, minutes logged per habit category
    since = date.today() - timedelta(days=7)
    logs = (
        db.query(models.HabitLog, models.Habit.category, models.Habit.name)
        .join(models.Habit, models.Habit.id == models.HabitLog.habit_id)
        .filter(models.HabitLog.date >= since, models.HabitLog.completed == True)
        .all()
    )
    totals = {}
    for log, category, name in logs:
        key = category or "Uncategorized"
        totals[key] = totals.get(key, 0) + (log.duration_minutes or 0)
    return [{"category": k, "hours": round(v / 60, 1)} for k, v in totals.items()]

@router.get("/daily-trend")
def daily_trend(days: int = 14, db: Session = Depends(get_db)):
    since = date.today() - timedelta(days=days)
    logs = db.query(models.HabitLog).filter(
        models.HabitLog.date >= since, models.HabitLog.completed == True
    ).all()
    by_day = {}
    for log in logs:
        d = str(log.date)
        by_day[d] = by_day.get(d, 0) + (log.duration_minutes or 0)
    return [{"date": d, "hours": round(mins / 60, 1)} for d, mins in sorted(by_day.items())]

@router.get("/streaks")
def streaks(db: Session = Depends(get_db)):
    habits = db.query(models.Habit).all()
    result = []
    for h in habits:
        logs = db.query(models.HabitLog).filter(
            models.HabitLog.habit_id == h.id, models.HabitLog.completed == True
        ).order_by(models.HabitLog.date.desc()).all()
        streak = 0
        expected = date.today()
        logged_dates = {l.date for l in logs}
        while expected in logged_dates:
            streak += 1
            expected -= timedelta(days=1)
        result.append({"habit": h.name, "category": h.category, "current_streak": streak})
    return sorted(result, key=lambda x: -x["current_streak"])

@router.get("/overview")
def overview(db: Session = Depends(get_db)):
    total_habits = db.query(models.Habit).count()
    tasks_done = db.query(models.Task).filter(models.Task.completed == True, models.Task.deleted_at.is_(None)).count()
    tasks_pending = db.query(models.Task).filter(models.Task.completed == False, models.Task.deleted_at.is_(None)).count()
    goals_active = db.query(models.Goal).filter(models.Goal.status == "active", models.Goal.deleted_at.is_(None)).count()
    goals_achieved = db.query(models.Goal).filter(models.Goal.status == "achieved", models.Goal.deleted_at.is_(None)).count()
    return {
        "total_habits": total_habits,
        "tasks_done": tasks_done,
        "tasks_pending": tasks_pending,
        "goals_active": goals_active,
        "goals_achieved": goals_achieved,
    }
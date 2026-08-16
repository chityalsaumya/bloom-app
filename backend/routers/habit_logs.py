from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from datetime import date
from database import SessionLocal
import models

router = APIRouter(prefix="/habit-logs", tags=["habit-logs"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class HabitLogCreate(BaseModel):
    habit_id: int
    date: date
    completed: bool = True
    duration_minutes: int | None = None

@router.post("/")
def create_habit_log(log: HabitLogCreate, db: Session = Depends(get_db)):
    existing = db.query(models.HabitLog).filter(
        models.HabitLog.habit_id == log.habit_id,
        models.HabitLog.date == log.date
    ).first()

    if existing:
        existing.completed = log.completed
        existing.duration_minutes = log.duration_minutes
        db.commit()
        db.refresh(existing)
        return existing

    new_log = models.HabitLog(**log.dict())
    db.add(new_log)
    db.commit()
    db.refresh(new_log)
    return new_log

@router.get("/")
def get_habit_logs(db: Session = Depends(get_db)):
    return db.query(models.HabitLog).all()
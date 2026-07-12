from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from database import SessionLocal
import models

router = APIRouter(prefix="/habits", tags=["habits"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class HabitCreate(BaseModel):
    user_id: int
    name: str
    category: str | None = None
    target_frequency: str = "daily"

@router.post("/")
def create_habit(habit: HabitCreate, db: Session = Depends(get_db)):
    new_habit = models.Habit(**habit.dict())
    db.add(new_habit)
    db.commit()
    db.refresh(new_habit)
    return new_habit

@router.get("/")
def get_habits(db: Session = Depends(get_db)):
    return db.query(models.Habit).all()
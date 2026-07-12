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

class HabitUpdate(BaseModel):
    name: str | None = None
    category: str | None = None
    target_frequency: str | None = None

@router.put("/{habit_id}")
def update_habit(habit_id: int, habit: HabitUpdate, db: Session = Depends(get_db)):
    db_habit = db.query(models.Habit).filter(models.Habit.id == habit_id).first()
    if not db_habit:
        return {"error": "Habit not found"}
    for key, value in habit.dict(exclude_unset=True).items():
        setattr(db_habit, key, value)
    db.commit()
    db.refresh(db_habit)
    return db_habit

@router.delete("/{habit_id}")
def delete_habit(habit_id: int, db: Session = Depends(get_db)):
    db_habit = db.query(models.Habit).filter(models.Habit.id == habit_id).first()
    if not db_habit:
        return {"error": "Habit not found"}

    # Delete all logs tied to this habit first
    db.query(models.HabitLog).filter(models.HabitLog.habit_id == habit_id).delete()

    db.delete(db_habit)
    db.commit()
    return {"message": "Habit deleted"}
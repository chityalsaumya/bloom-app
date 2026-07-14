from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from datetime import date, datetime
from database import SessionLocal
import models

router = APIRouter(prefix="/goals", tags=["goals"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class GoalCreate(BaseModel):
    user_id: int = 1
    title: str
    progress_percent: int = 0
    target_date: date | None = None
    status: str = "active"

class GoalUpdate(BaseModel):
    title: str | None = None
    progress_percent: int | None = None
    target_date: date | None = None
    status: str | None = None

@router.post("/")
def create_goal(goal: GoalCreate, db: Session = Depends(get_db)):
    new_goal = models.Goal(**goal.dict())
    db.add(new_goal)
    db.commit()
    db.refresh(new_goal)
    return new_goal

@router.get("/")
def get_goals(db: Session = Depends(get_db)):
    return db.query(models.Goal)\
        .filter(models.Goal.deleted_at.is_(None))\
        .order_by(models.Goal.created_at.desc()).all()

@router.put("/{goal_id}")
def update_goal(goal_id: int, goal: GoalUpdate, db: Session = Depends(get_db)):
    db_goal = db.query(models.Goal).filter(models.Goal.id == goal_id).first()
    if not db_goal:
        return {"error": "Goal not found"}
    for key, value in goal.dict(exclude_unset=True).items():
        setattr(db_goal, key, value)
    db.commit()
    db.refresh(db_goal)
    return db_goal

@router.delete("/{goal_id}")
def delete_goal(goal_id: int, db: Session = Depends(get_db)):
    db_goal = db.query(models.Goal).filter(models.Goal.id == goal_id).first()
    if not db_goal:
        return {"error": "Goal not found"}
    db_goal.deleted_at = datetime.utcnow()
    db.commit()
    return {"message": "Goal soft-deleted"}
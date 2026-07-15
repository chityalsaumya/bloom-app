from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from datetime import date, datetime
from database import SessionLocal
import models

router = APIRouter(prefix="/tasks", tags=["tasks"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class TaskCreate(BaseModel):
    user_id: int = 1
    title: str
    due_date: date | None = None
    category: str | None = None
    completed: bool = False

class TaskUpdate(BaseModel):
    title: str | None = None
    due_date: date | None = None
    category: str | None = None
    completed: bool | None = None

@router.post("/")
def create_task(task: TaskCreate, db: Session = Depends(get_db)):
    new_task = models.Task(**task.dict())
    db.add(new_task)
    db.commit()
    db.refresh(new_task)
    return new_task

@router.get("/")
def get_tasks(db: Session = Depends(get_db)):
    return db.query(models.Task)\
        .filter(models.Task.deleted_at.is_(None))\
        .order_by(models.Task.due_date.asc().nullslast()).all()

@router.put("/{task_id}")
def update_task(task_id: int, task: TaskUpdate, db: Session = Depends(get_db)):
    db_task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not db_task:
        return {"error": "Task not found"}
    for key, value in task.dict(exclude_unset=True).items():
        setattr(db_task, key, value)
    db.commit()
    db.refresh(db_task)
    return db_task

@router.delete("/{task_id}")
def delete_task(task_id: int, db: Session = Depends(get_db)):
    db_task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not db_task:
        return {"error": "Task not found"}
    db_task.deleted_at = datetime.utcnow()
    db.commit()
    return {"message": "Task soft-deleted"}
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from datetime import date
from database import SessionLocal
import models

router = APIRouter(prefix="/journal", tags=["journal"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class JournalCreate(BaseModel):
    user_id: int = 1
    date: date
    text: str
    mood: str | None = None

@router.post("/")
def create_entry(entry: JournalCreate, db: Session = Depends(get_db)):
    existing = db.query(models.JournalEntry).filter(
        models.JournalEntry.user_id == entry.user_id,
        models.JournalEntry.date == entry.date
    ).first()

    if existing:
        existing.text = entry.text
        existing.mood = entry.mood
        db.commit()
        db.refresh(existing)
        return existing

    new_entry = models.JournalEntry(**entry.dict())
    db.add(new_entry)
    db.commit()
    db.refresh(new_entry)
    return new_entry

@router.get("/")
def get_entries(db: Session = Depends(get_db)):
    return db.query(models.JournalEntry)\
        .filter(models.JournalEntry.deleted_at.is_(None))\
        .order_by(models.JournalEntry.date.desc()).all()

@router.delete("/{entry_id}")
def delete_entry(entry_id: int, db: Session = Depends(get_db)):
    from datetime import datetime
    entry = db.query(models.JournalEntry).filter(models.JournalEntry.id == entry_id).first()
    if not entry:
        return {"error": "Entry not found"}
    entry.deleted_at = datetime.utcnow()
    db.commit()
    return {"message": "Entry soft-deleted (recoverable)"}
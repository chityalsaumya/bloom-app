from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from datetime import datetime
from database import SessionLocal
import models

router = APIRouter(prefix="/learning", tags=["learning"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class CourseCreate(BaseModel):
    user_id: int = 1
    name: str
    category: str | None = None
    level: str = "Beginner"
    progress_percent: int = 0
    is_current: bool = False

class CourseUpdate(BaseModel):
    name: str | None = None
    category: str | None = None
    level: str | None = None
    progress_percent: int | None = None
    is_current: bool | None = None

@router.post("/")
def create_course(course: CourseCreate, db: Session = Depends(get_db)):
    new_course = models.Course(**course.dict())
    db.add(new_course)
    db.commit()
    db.refresh(new_course)
    return new_course

@router.get("/")
def get_courses(db: Session = Depends(get_db)):
    return db.query(models.Course)\
        .filter(models.Course.deleted_at.is_(None))\
        .order_by(models.Course.created_at.desc()).all()

@router.put("/{course_id}")
def update_course(course_id: int, course: CourseUpdate, db: Session = Depends(get_db)):
    db_course = db.query(models.Course).filter(models.Course.id == course_id).first()
    if not db_course:
        return {"error": "Course not found"}
    for key, value in course.dict(exclude_unset=True).items():
        setattr(db_course, key, value)
    db.commit()
    db.refresh(db_course)
    return db_course

@router.delete("/{course_id}")
def delete_course(course_id: int, db: Session = Depends(get_db)):
    db_course = db.query(models.Course).filter(models.Course.id == course_id).first()
    if not db_course:
        return {"error": "Course not found"}
    db_course.deleted_at = datetime.utcnow()
    db.commit()
    return {"message": "Course soft-deleted"}
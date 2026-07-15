from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from datetime import datetime
from database import SessionLocal
import models

router = APIRouter(prefix="/projects", tags=["projects"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class ProjectCreate(BaseModel):
    user_id: int = 1
    name: str
    tech_stack: str | None = None
    status: str = "planning"
    progress_percent: int = 0
    notes: str | None = None

class ProjectUpdate(BaseModel):
    name: str | None = None
    tech_stack: str | None = None
    status: str | None = None
    progress_percent: int | None = None
    notes: str | None = None

@router.post("/")
def create_project(project: ProjectCreate, db: Session = Depends(get_db)):
    new_project = models.Project(**project.dict())
    db.add(new_project)
    db.commit()
    db.refresh(new_project)
    return new_project

@router.get("/")
def get_projects(db: Session = Depends(get_db)):
    return db.query(models.Project)\
        .filter(models.Project.deleted_at.is_(None))\
        .order_by(models.Project.created_at.desc()).all()

@router.put("/{project_id}")
def update_project(project_id: int, project: ProjectUpdate, db: Session = Depends(get_db)):
    db_project = db.query(models.Project).filter(models.Project.id == project_id).first()
    if not db_project:
        return {"error": "Project not found"}
    for key, value in project.dict(exclude_unset=True).items():
        setattr(db_project, key, value)
    db.commit()
    db.refresh(db_project)
    return db_project

@router.delete("/{project_id}")
def delete_project(project_id: int, db: Session = Depends(get_db)):
    db_project = db.query(models.Project).filter(models.Project.id == project_id).first()
    if not db_project:
        return {"error": "Project not found"}
    db_project.deleted_at = datetime.utcnow()
    db.commit()
    return {"message": "Project soft-deleted"}
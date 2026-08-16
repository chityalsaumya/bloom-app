from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from datetime import datetime
from database import SessionLocal
import models

router = APIRouter(prefix="/accounts", tags=["accounts"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class AccountCreate(BaseModel):
    user_id: int = 1
    name: str
    type: str | None = None

@router.post("/")
def create_account(acc: AccountCreate, db: Session = Depends(get_db)):
    new_acc = models.Account(**acc.dict())
    db.add(new_acc); db.commit(); db.refresh(new_acc)
    return new_acc

@router.get("/")
def get_accounts(db: Session = Depends(get_db)):
    return db.query(models.Account).filter(models.Account.deleted_at.is_(None)).all()

@router.delete("/{account_id}")
def delete_account(account_id: int, db: Session = Depends(get_db)):
    acc = db.query(models.Account).filter(models.Account.id == account_id).first()
    if not acc:
        return {"error": "Account not found"}
    acc.deleted_at = datetime.utcnow()
    db.commit()
    return {"message": "Account soft-deleted"}

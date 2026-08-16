from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, extract
from pydantic import BaseModel
from datetime import date, datetime
from database import SessionLocal
import models

router = APIRouter(prefix="/expenses", tags=["expenses"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class ExpenseCreate(BaseModel):
    user_id: int = 1
    amount: int                       # paise/cents
    category: str
    name: str
    type: str = "expense"             # expense | lent | borrowed | income
    account_id: int | None = None
    txn_date: date
    return_by: date | None = None
    notes: str | None = None

class ExpenseUpdate(BaseModel):
    amount: int | None = None
    category: str | None = None
    name: str | None = None
    type: str | None = None
    account_id: int | None = None
    txn_date: date | None = None
    return_by: date | None = None
    returned: bool | None = None
    returned_date: date | None = None
    notes: str | None = None

@router.post("/")
def create_expense(exp: ExpenseCreate, db: Session = Depends(get_db)):
    new_exp = models.Expense(**exp.dict())
    db.add(new_exp); db.commit(); db.refresh(new_exp)
    return new_exp

@router.get("/")
def get_expenses(month: int | None = None, year: int | None = None, db: Session = Depends(get_db)):
    q = db.query(models.Expense).filter(models.Expense.deleted_at.is_(None))
    if month: q = q.filter(extract("month", models.Expense.txn_date) == month)
    if year: q = q.filter(extract("year", models.Expense.txn_date) == year)
    return q.order_by(models.Expense.txn_date.desc()).all()

@router.put("/{expense_id}")
def update_expense(expense_id: int, exp: ExpenseUpdate, db: Session = Depends(get_db)):
    db_exp = db.query(models.Expense).filter(models.Expense.id == expense_id).first()
    if not db_exp:
        return {"error": "Expense not found"}
    for key, value in exp.dict(exclude_unset=True).items():
        setattr(db_exp, key, value)
    db.commit(); db.refresh(db_exp)
    return db_exp

@router.delete("/{expense_id}")
def delete_expense(expense_id: int, db: Session = Depends(get_db)):
    db_exp = db.query(models.Expense).filter(models.Expense.id == expense_id).first()
    if not db_exp:
        return {"error": "Expense not found"}
    db_exp.deleted_at = datetime.utcnow()
    db.commit()
    return {"message": "Expense soft-deleted"}

@router.get("/stats")
def monthly_stats(month: int, year: int, db: Session = Depends(get_db)):
    base = db.query(models.Expense).filter(
        models.Expense.deleted_at.is_(None),
        extract("month", models.Expense.txn_date) == month,
        extract("year", models.Expense.txn_date) == year,
    )
    by_category = db.query(models.Expense.category, func.sum(models.Expense.amount)) \
        .filter(models.Expense.id.in_([e.id for e in base])) \
        .group_by(models.Expense.category).all()

    total_expense = sum(e.amount for e in base if e.type == "expense")
    total_income = sum(e.amount for e in base if e.type == "income")
    lent_pending = [e for e in base if e.type == "lent" and not e.returned]
    borrowed_pending = [e for e in base if e.type == "borrowed" and not e.returned]

    return {
        "by_category": [{"category": c, "amount": a} for c, a in by_category],
        "total_expense": total_expense,
        "total_income": total_income,
        "net": total_income - total_expense,
        "money_lent_out_pending": sum(e.amount for e in lent_pending),
        "money_borrowed_pending": sum(e.amount for e in borrowed_pending),
        "lent_pending_count": len(lent_pending),
        "borrowed_pending_count": len(borrowed_pending),
    }

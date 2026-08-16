from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
import requests
from database import SessionLocal
import rag_utils

router = APIRouter(prefix="/rag", tags=["rag"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class AskRequest(BaseModel):
    question: str

@router.post("/reindex")
def reindex(db: Session = Depends(get_db)):
    rag_utils.reindex_all(db)
    return {"message": "Reindexed"}

@router.post("/ask")
def ask(req: AskRequest):
    chunks = rag_utils.retrieve(req.question)
    context = "\n".join(chunks) if chunks else "No relevant data found."

    response = requests.post(
        "http://localhost:11434/api/generate",
        json={
            "model": "llama3.1",
            "prompt": f"Answer the user's question using ONLY this context from their personal life-tracking app:\n\n{context}\n\nQuestion: {req.question}\nAnswer concisely:",
            "stream": False,
        },
    )
    return {"answer": response.json().get("response", "").strip(), "sources": chunks}

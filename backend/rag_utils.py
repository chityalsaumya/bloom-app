import chromadb
import requests
import models

# local persistent vector store, no cloud dependency
client = chromadb.PersistentClient(path="./chroma_data")
collection = client.get_or_create_collection("bloom_memory")

def embed(text: str) -> list[float]:
    r = requests.post("http://localhost:11434/api/embeddings",
                       json={"model": "nomic-embed-text", "prompt": text})
    return r.json()["embedding"]

def index_item(doc_id: str, text: str, metadata: dict):
    collection.upsert(ids=[doc_id], embeddings=[embed(text)], documents=[text], metadatas=[metadata])

def reindex_all(db):
    # call this once, or after bulk data changes, to (re)build the vector store
    for j in db.query(models.JournalEntry).filter(models.JournalEntry.deleted_at.is_(None)).all():
        index_item(f"journal_{j.id}", f"{j.date}: {j.text}", {"type": "journal", "date": str(j.date)})
    for t in db.query(models.Task).filter(models.Task.deleted_at.is_(None)).all():
        index_item(f"task_{t.id}", f"Task: {t.title} ({t.category})", {"type": "task"})
    for g in db.query(models.Goal).filter(models.Goal.deleted_at.is_(None)).all():
        index_item(f"goal_{g.id}", f"Goal: {g.title} - {g.progress_percent}% done", {"type": "goal"})
    for e in db.query(models.Expense).filter(models.Expense.deleted_at.is_(None)).all():
        index_item(f"expense_{e.id}", f"{e.txn_date}: {e.type} {e.amount/100} to/from {e.name} ({e.category})", {"type": "expense"})

def retrieve(query: str, n_results: int = 5) -> list[str]:
    results = collection.query(query_embeddings=[embed(query)], n_results=n_results)
    return results["documents"][0] if results["documents"] else []

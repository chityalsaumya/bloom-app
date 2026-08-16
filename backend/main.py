from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import habits, habit_logs, ai_coach, journal, goals, tasks, projects, learning, expenses, accounts, rag, analytics

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(habits.router)
app.include_router(habit_logs.router)
app.include_router(ai_coach.router)
app.include_router(journal.router)
app.include_router(goals.router)
app.include_router(tasks.router)
app.include_router(projects.router)
app.include_router(learning.router)
app.include_router(expenses.router)
app.include_router(accounts.router)
app.include_router(rag.router)
app.include_router(analytics.router)


@app.get("/")
def read_root():
    return {"message": "Bloom backend is alive! 🌸"}
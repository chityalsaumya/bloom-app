# Bloom App — Build Log

## Day 1 — Foundation + Core Modules

### Setup
- GitHub repo created and connected
- FastAPI backend + PostgreSQL database set up
- Next.js frontend with Tailwind + shadcn/ui
- Sunshine theme applied (cream/lavender/yellow palette)
- Proper routing set up — each module is its own page with working sidebar navigation

### Modules built (backend CRUD + cute frontend UI for each):
1. **Habits** — create, view, daily check-off, edit, delete (with cascade-safe soft handling for logs)
2. **Journal** — one entry per day, editable, emoji-insert mood picker, soft-delete (entries never truly lost)
3. **Goals** — active/achieved tabs, progress slider, auto-marks "achieved" at 100%
4. **Tasks** — Today/Upcoming/Completed tabs with live counts, overdue warnings
5. **Projects** — status badges (planning/in progress/completed), progress tracking — Bloom itself logged as Project #1
6. **Learning Hub** — category tabs (Python/AI-ML/Java/Other), "Continue Learning" highlight card

### AI Coach (the flagship feature)
- Powered by local Ollama (llama3.1) — fully open-source, no API costs
- Natural language actions: can CREATE and COMPLETE habits just by chatting
- Full chat history persisted in Postgres — survives page refresh
- Context-aware: pulls real data from Habits, Journal, Goals, Tasks, Projects, and Learning Hub to answer questions accurately instead of guessing

### Engineering decisions made along the way
- Soft deletes (`deleted_at`) instead of hard deletes across modules — no data ever truly lost
- Centralized `API_URL` config instead of hardcoded ports — one place to update if ports change
- `bloom:refresh` custom event pattern — keeps UI in sync across components when AI Coach takes an action
- Every table already includes `user_id` — ready for real multi-user auth later without restructuring

## Tech stack used
FastAPI, PostgreSQL, SQLAlchemy, Next.js, Tailwind CSS, shadcn/ui, Ollama (llama3.1)

## What's left (from the 13-page plan)
Calendar, Progress & Analytics, GitHub Tracker, LinkedIn Tracker, Settings/Profile

## Next session
- Continue with remaining modules, OR
- Add real user authentication (JWT) now that the user_id pattern is already in place everywhere
"use client";
import { useState, useEffect } from "react";

export default function Goals() {
  const [goals, setGoals] = useState([]);
  const [tab, setTab] = useState("active");
  const [title, setTitle] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editProgress, setEditProgress] = useState(0);

  useEffect(() => {
    fetchGoals();
    window.addEventListener("bloom:refresh", fetchGoals);
  }, []);

  function fetchGoals() {
    fetch("http://127.0.0.1:8000/goals/")
      .then((res) => res.json())
      .then(setGoals)
      .catch((err) => console.error(err));
  }

  function createGoal(e) {
    e.preventDefault();
    if (!title.trim()) return;

    fetch("http://127.0.0.1:8000/goals/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        progress_percent: 0,
        target_date: targetDate || null,
        status: "active",
      }),
    })
      .then(() => {
        setTitle("");
        setTargetDate("");
        fetchGoals();
      })
      .catch((err) => console.error(err));
  }

  function updateProgress(goal, newProgress) {
    const clamped = Math.max(0, Math.min(100, newProgress));
    const newStatus = clamped >= 100 ? "achieved" : "active";

    fetch(`http://127.0.0.1:8000/goals/${goal.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ progress_percent: clamped, status: newStatus }),
    })
      .then(() => {
        fetchGoals();
        window.dispatchEvent(new Event("bloom:refresh"));
      })
      .catch((err) => console.error(err));
  }

  function deleteGoal(id) {
    fetch(`http://127.0.0.1:8000/goals/${id}`, { method: "DELETE" }).then(fetchGoals);
  }

  const filteredGoals = goals.filter((g) =>
    tab === "active" ? g.status === "active" : g.status === "achieved"
  );

  return (
    <div className="bg-[var(--card)] rounded-3xl p-6 shadow-sm border border-[var(--border)]">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold flex items-center gap-2">🎯 My Goals</h2>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setTab("active")}
          className={`text-xs px-4 py-1.5 rounded-full transition-colors ${
            tab === "active" ? "bg-[var(--primary)] text-white" : "border border-[var(--border)] hover:bg-[var(--accent)]"
          }`}
        >
          Active Goals
        </button>
        <button
          onClick={() => setTab("achieved")}
          className={`text-xs px-4 py-1.5 rounded-full transition-colors ${
            tab === "achieved" ? "bg-[var(--primary)] text-white" : "border border-[var(--border)] hover:bg-[var(--accent)]"
          }`}
        >
          Achieved 🏆
        </button>
      </div>

      {/* New Goal Form */}
      <form onSubmit={createGoal} className="flex gap-2 mb-5">
        <input
          type="text"
          placeholder="New goal title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="flex-1 rounded-full border border-[var(--border)] px-4 py-2 text-sm bg-[var(--background)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
        />
        <input
          type="date"
          value={targetDate}
          onChange={(e) => setTargetDate(e.target.value)}
          className="rounded-full border border-[var(--border)] px-3 py-2 text-sm bg-[var(--background)]"
        />
        <button
          type="submit"
          className="rounded-full bg-[var(--primary)] text-white px-5 py-2 text-sm font-medium hover:bg-[var(--bloom-primary-dark)] transition-colors"
        >
          + New Goal
        </button>
      </form>

      {/* Goals List */}
      {filteredGoals.length === 0 ? (
        <p className="text-[var(--muted-foreground)] text-center py-6 text-sm">
          {tab === "active" ? "No active goals yet — dream big! 🌱" : "No achieved goals yet — you'll get there! 💪"}
        </p>
      ) : (
        <div className="space-y-3">
          {filteredGoals.map((goal) => (
            <div
              key={goal.id}
              className="bg-[var(--background)] rounded-2xl px-4 py-3 border border-[var(--border)]"
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`text-sm font-medium ${goal.status === "achieved" ? "line-through text-[var(--muted-foreground)]" : ""}`}>
                  {goal.status === "achieved" && "🏆 "}{goal.title}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[var(--muted-foreground)]">
                    {goal.target_date ? `Target: ${goal.target_date}` : ""}
                  </span>
                  <button onClick={() => deleteGoal(goal.id)} className="text-xs text-red-400 hover:text-red-500">
                    🗑️
                  </button>
                </div>
              </div>

              {/* Progress bar */}
              <div className="flex items-center gap-2">
                <div className="flex-1 h-2 rounded-full bg-[var(--border)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--primary)] transition-all duration-300"
                    style={{ width: `${goal.progress_percent}%` }}
                  />
                </div>
                <span className="text-xs text-[var(--muted-foreground)] w-10 text-right">
                  {goal.progress_percent}%
                </span>
              </div>

              {/* Quick progress adjust buttons */}
              {goal.status === "active" && (
                <div className="flex gap-1 mt-2">
                  <button
                    onClick={() => updateProgress(goal, goal.progress_percent - 10)}
                    className="text-xs px-2 py-0.5 rounded-full border border-[var(--border)] hover:bg-[var(--accent)]"
                  >
                    −10%
                  </button>
                  <button
                    onClick={() => updateProgress(goal, goal.progress_percent + 10)}
                    className="text-xs px-2 py-0.5 rounded-full border border-[var(--border)] hover:bg-[var(--accent)]"
                  >
                    +10%
                  </button>
                  <button
                    onClick={() => updateProgress(goal, 100)}
                    className="text-xs px-2 py-0.5 rounded-full bg-[var(--accent)] hover:bg-[var(--primary)] hover:text-white transition-colors"
                  >
                    🎉 Mark Complete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
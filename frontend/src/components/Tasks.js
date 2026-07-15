"use client";
import { useState, useEffect } from "react";
import { API_URL } from "@/lib/api";

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [tab, setTab] = useState("today");
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [category, setCategory] = useState("");

  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    fetchTasks();
    window.addEventListener("bloom:refresh", fetchTasks);
  }, []);

  function fetchTasks() {
    fetch(`${API_URL}/tasks/`)
      .then((res) => res.json())
      .then(setTasks)
      .catch((err) => console.error(err));
  }

  function createTask(e) {
    e.preventDefault();
    if (!title.trim()) return;

    fetch(`${API_URL}/tasks/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        due_date: dueDate || null,
        category: category || null,
        completed: false,
      }),
    })
      .then(() => {
        setTitle("");
        setDueDate("");
        setCategory("");
        fetchTasks();
      })
      .catch((err) => console.error(err));
  }

  function toggleComplete(task) {
    fetch(`${API_URL}/tasks/${task.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: !task.completed }),
    })
      .then(() => {
        fetchTasks();
        window.dispatchEvent(new Event("bloom:refresh"));
      })
      .catch((err) => console.error(err));
  }

  function deleteTask(id) {
    fetch(`${API_URL}/tasks/${id}`, { method: "DELETE" }).then(fetchTasks);
  }

  const filteredTasks = tasks.filter((t) => {
    if (tab === "completed") return t.completed;
    if (tab === "today") return !t.completed && t.due_date === today;
    if (tab === "upcoming") return !t.completed && t.due_date && t.due_date > today;
    return !t.completed; // "all"
  });

  const tabCounts = {
    today: tasks.filter((t) => !t.completed && t.due_date === today).length,
    upcoming: tasks.filter((t) => !t.completed && t.due_date && t.due_date > today).length,
    completed: tasks.filter((t) => t.completed).length,
  };

  return (
    <div className="bg-[var(--card)] rounded-3xl p-6 shadow-sm border border-[var(--border)]">
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">📝 My Tasks</h2>

      {/* Tabs */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {[
          { key: "all", label: "All" },
          { key: "today", label: `Today (${tabCounts.today})` },
          { key: "upcoming", label: `Upcoming (${tabCounts.upcoming})` },
          { key: "completed", label: `Completed (${tabCounts.completed})` },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`text-xs px-4 py-1.5 rounded-full transition-colors ${
              tab === t.key ? "bg-[var(--primary)] text-white" : "border border-[var(--border)] hover:bg-[var(--accent)]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* New Task Form */}
      <form onSubmit={createTask} className="flex gap-2 mb-5 flex-wrap">
        <input
          type="text"
          placeholder="New task..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="flex-1 min-w-[140px] rounded-full border border-[var(--border)] px-4 py-2 text-sm bg-[var(--background)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
        />
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="rounded-full border border-[var(--border)] px-3 py-2 text-sm bg-[var(--background)]"
        />
        <input
          type="text"
          placeholder="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-28 rounded-full border border-[var(--border)] px-3 py-2 text-sm bg-[var(--background)]"
        />
        <button
          type="submit"
          className="rounded-full bg-[var(--primary)] text-white px-5 py-2 text-sm font-medium hover:bg-[var(--bloom-primary-dark)] transition-colors"
        >
          + Add
        </button>
      </form>

      {/* Task List */}
      {filteredTasks.length === 0 ? (
        <p className="text-[var(--muted-foreground)] text-center py-6 text-sm">
          {tab === "completed" ? "Nothing completed yet — get to it! 💪" : "No tasks here — you're all clear! 🌸"}
        </p>
      ) : (
        <ul className="space-y-2">
          {filteredTasks.map((task) => (
            <li
              key={task.id}
              className="flex items-center justify-between bg-[var(--background)] rounded-2xl px-4 py-3 border border-[var(--border)] hover:shadow-sm transition-shadow"
            >
              <span className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => toggleComplete(task)}
                  className="w-4 h-4 rounded-full accent-[var(--primary)]"
                />
                <span className={task.completed ? "line-through text-[var(--muted-foreground)]" : ""}>
                  {task.title}
                </span>
                {task.category && (
                  <span className="text-xs bg-[var(--accent)] text-[var(--foreground)] px-2 py-0.5 rounded-full">
                    {task.category}
                  </span>
                )}
              </span>
              <span className="flex items-center gap-2">
                {task.due_date && (
                  <span className={`text-xs ${task.due_date < today && !task.completed ? "text-red-400" : "text-[var(--muted-foreground)]"}`}>
                    {task.due_date < today && !task.completed ? "⚠️ Overdue" : task.due_date}
                  </span>
                )}
                <button onClick={() => deleteTask(task.id)} className="text-xs text-red-400 hover:text-red-500">
                  🗑️
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
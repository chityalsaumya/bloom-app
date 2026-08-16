"use client";
import { useEffect, useState } from "react";

export default function DashboardContent() {
    const [habits, setHabits] = useState([]);
    const [logs, setLogs] = useState([]);
    const [newHabitName, setNewHabitName] = useState("");
    const [newHabitCategory, setNewHabitCategory] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [editName, setEditName] = useState("");
    const [editCategory, setEditCategory] = useState("");
    const [durations, setDurations] = useState({}); // { habitId: minutes }

    const [topStreak, setTopStreak] = useState(0);
    const [weeklyHours, setWeeklyHours] = useState(0);
    const [tasksDone, setTasksDone] = useState(0);
    const [tasksTotal, setTasksTotal] = useState(0);

    const today = new Date().toISOString().split("T")[0];

    useEffect(() => {
        fetchHabits();
        fetchLogs();
        fetchStats();
        window.addEventListener("bloom:refresh", () => {
            fetchHabits();
            fetchLogs();
            fetchStats();
        });
    }, []);

    function fetchHabits() {
        fetch("http://127.0.0.1:8003/habits/")
            .then((res) => res.json())
            .then(setHabits);
    }

    function fetchLogs() {
        fetch("http://127.0.0.1:8003/habit-logs/")
            .then((res) => res.json())
            .then(setLogs);
    }

    function fetchStats() {
        fetch("http://127.0.0.1:8003/analytics/streaks")
            .then((res) => res.json())
            .then((data) => setTopStreak(data.length > 0 ? data[0].current_streak : 0));

        fetch("http://127.0.0.1:8003/analytics/weekly-hours")
            .then((res) => res.json())
            .then((data) => setWeeklyHours(data.reduce((sum, d) => sum + d.hours, 0)));

        fetch("http://127.0.0.1:8003/analytics/overview")
            .then((res) => res.json())
            .then((data) => {
                setTasksDone(data.tasks_done);
                setTasksTotal(data.tasks_done + data.tasks_pending);
            });
    }

    function isCompletedToday(habitId) {
        return logs.some((log) => log.habit_id === habitId && log.date === today && log.completed);
    }

    const completedTodayCount = habits.filter((h) => isCompletedToday(h.id)).length;
    const weeklyProgressPercent = habits.length > 0 ? Math.round((completedTodayCount / habits.length) * 100) : 0;

    function toggleHabit(habitId) {
        const completed = !isCompletedToday(habitId);
        const duration = durations[habitId] ? parseInt(durations[habitId]) : null;
        fetch("http://127.0.0.1:8003/habit-logs/", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ habit_id: habitId, date: today, completed, duration_minutes: duration }),
        }).then(() => {
            fetchLogs();
            fetchStats();
        });
    }

    function createHabit(e) {
        e.preventDefault();
        if (!newHabitName.trim()) return;
        fetch("http://127.0.0.1:8003/habits/", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ user_id: 1, name: newHabitName, category: newHabitCategory || null, target_frequency: "daily" }),
        }).then(() => {
            setNewHabitName("");
            setNewHabitCategory("");
            fetchHabits();
        });
    }

    function startEdit(habit) {
        setEditingId(habit.id);
        setEditName(habit.name);
        setEditCategory(habit.category || "");
    }

    function saveEdit(habitId) {
        fetch(`http://127.0.0.1:8003/habits/${habitId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: editName, category: editCategory }),
        }).then(() => {
            setEditingId(null);
            fetchHabits();
        });
    }

    function deleteHabit(habitId) {
        fetch(`http://127.0.0.1:8003/habits/${habitId}`, { method: "DELETE" }).then(() => fetchHabits());
    }

    return (
        <main className="flex-1 p-6 space-y-6">
            <div className="bg-[var(--card)] rounded-3xl p-6 shadow-sm border border-[var(--border)]">
                <h1 className="text-2xl font-semibold text-[var(--foreground)]">
                    Good morning, Saumya! 🌼
                </h1>
                <p className="text-[var(--muted-foreground)] mt-1">
                    You've got this, one step at a time. ✨
                </p>
            </div>

            <div className="grid grid-cols-4 gap-4">
                <StatCard label="🔥 Streak" value={`${topStreak} day${topStreak === 1 ? "" : "s"}`} />
                <StatCard label="📈 Today's Progress" value={`${weeklyProgressPercent}%`} />
                <StatCard label="⏰ Focus Hours (7d)" value={`${weeklyHours.toFixed(1)}h`} />
                <StatCard label="✅ Tasks Done" value={`${tasksDone}/${tasksTotal}`} />
            </div>

            <div className="bg-[var(--card)] rounded-3xl p-6 shadow-sm border border-[var(--border)]">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    🌱 Today's Habits
                </h2>

                <form onSubmit={createHabit} className="flex gap-2 mb-5">
                    <input
                        type="text"
                        placeholder="✨ New habit name"
                        value={newHabitName}
                        onChange={(e) => setNewHabitName(e.target.value)}
                        className="flex-1 rounded-full border border-[var(--border)] px-4 py-2 text-sm bg-[var(--background)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                    />
                    <input
                        type="text"
                        placeholder="Category"
                        value={newHabitCategory}
                        onChange={(e) => setNewHabitCategory(e.target.value)}
                        className="w-36 rounded-full border border-[var(--border)] px-4 py-2 text-sm bg-[var(--background)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                    />
                    <button
                        type="submit"
                        className="rounded-full bg-[var(--primary)] text-white px-5 py-2 text-sm font-medium hover:bg-[var(--bloom-primary-dark)] transition-colors shadow-sm"
                    >
                        + Add
                    </button>
                </form>

                {habits.length === 0 ? (
                    <p className="text-[var(--muted-foreground)] text-center py-6">
                        No habits yet — plant your first one! 🌱
                    </p>
                ) : (
                    <ul className="space-y-3">
                        {habits.map((habit) => (
                            <li
                                key={habit.id}
                                className="flex items-center justify-between bg-[var(--background)] rounded-2xl px-4 py-3 border border-[var(--border)] hover:shadow-sm transition-shadow"
                            >
                                {editingId === habit.id ? (
                                    <div className="flex gap-2 flex-1">
                                        <input
                                            value={editName}
                                            onChange={(e) => setEditName(e.target.value)}
                                            className="flex-1 rounded-full border border-[var(--border)] px-3 py-1 text-sm bg-[var(--card)]"
                                        />
                                        <input
                                            value={editCategory}
                                            onChange={(e) => setEditCategory(e.target.value)}
                                            placeholder="Category"
                                            className="w-32 rounded-full border border-[var(--border)] px-3 py-1 text-sm bg-[var(--card)]"
                                        />
                                        <button onClick={() => saveEdit(habit.id)} className="text-xs bg-[var(--primary)] text-white px-3 py-1 rounded-full">
                                            Save
                                        </button>
                                        <button onClick={() => setEditingId(null)} className="text-xs px-3 py-1 rounded-full border border-[var(--border)]">
                                            Cancel
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        <span className="flex items-center gap-3">
                                            <input
                                                type="checkbox"
                                                checked={isCompletedToday(habit.id)}
                                                onChange={() => toggleHabit(habit.id)}
                                                className="w-4 h-4 rounded-full accent-[var(--primary)]"
                                            />
                                            <input
                                                type="number"
                                                min="0"
                                                placeholder="min"
                                                value={durations[habit.id] || ""}
                                                onChange={(e) => setDurations({ ...durations, [habit.id]: e.target.value })}
                                                className="w-14 rounded-full border border-[var(--border)] px-2 py-1 text-xs bg-[var(--card)] focus:outline-none focus:ring-1 focus:ring-[var(--primary)]"
                                            />
                                            <span className={isCompletedToday(habit.id) ? "line-through text-[var(--muted-foreground)]" : ""}>
                                                {habit.name}
                                            </span>
                                            {habit.category && (
                                                <span className="text-xs bg-[var(--accent)] text-[var(--foreground)] px-2 py-0.5 rounded-full">
                                                    {habit.category}
                                                </span>
                                            )}
                                        </span>
                                        <span className="flex gap-2">
                                            <button onClick={() => startEdit(habit)} className="text-xs px-3 py-1 rounded-full border border-[var(--border)] hover:bg-[var(--accent)] transition-colors">
                                                ✏️ Edit
                                            </button>
                                            <button onClick={() => deleteHabit(habit.id)} className="text-xs px-3 py-1 rounded-full border border-red-200 text-red-400 hover:bg-red-50 transition-colors">
                                                🗑️ Delete
                                            </button>
                                        </span>
                                    </>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </main>
    );
}

function StatCard({ label, value }) {
    return (
        <div className="bg-[var(--card)] rounded-2xl p-4 shadow-sm border border-[var(--border)] hover:shadow-md transition-shadow">
            <p className="text-sm text-[var(--muted-foreground)]">{label}</p>
            <p className="text-xl font-semibold mt-1 text-[var(--foreground)]">{value}</p>
        </div>
    );
}
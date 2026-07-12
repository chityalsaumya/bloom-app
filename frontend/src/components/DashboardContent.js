"use client";
import { useEffect, useState } from "react";

export default function DashboardContent() {
    const [habits, setHabits] = useState([]);
    const [logs, setLogs] = useState([]);
    const [newHabitName, setNewHabitName] = useState("");
    const [newHabitCategory, setNewHabitCategory] = useState("");

    const today = new Date().toISOString().split("T")[0]; // e.g. "2026-07-12"

    useEffect(() => {
        fetchHabits();
        fetchLogs();
    }, []);

    function fetchHabits() {
        fetch("http://127.0.0.1:8000/habits/")
            .then((res) => res.json())
            .then((data) => setHabits(data))
            .catch((err) => console.error("Error fetching habits:", err));
    }

    function fetchLogs() {
        fetch("http://127.0.0.1:8000/habit-logs/")
            .then((res) => res.json())
            .then((data) => setLogs(data))
            .catch((err) => console.error("Error fetching logs:", err));
    }

    function isCompletedToday(habitId) {
        return logs.some(
            (log) => log.habit_id === habitId && log.date === today && log.completed
        );
    }

    function toggleHabit(habitId) {
        const completed = !isCompletedToday(habitId);
        fetch("http://127.0.0.1:8000/habit-logs/", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ habit_id: habitId, date: today, completed }),
        })
            .then((res) => res.json())
            .then(() => fetchLogs())
            .catch((err) => console.error("Error toggling habit:", err));
    }

    function createHabit(e) {
        e.preventDefault();
        if (!newHabitName.trim()) return;

        fetch("http://127.0.0.1:8000/habits/", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                user_id: 1,
                name: newHabitName,
                category: newHabitCategory || null,
                target_frequency: "daily",
            }),
        })
            .then((res) => res.json())
            .then(() => {
                setNewHabitName("");
                setNewHabitCategory("");
                fetchHabits();
            })
            .catch((err) => console.error("Error creating habit:", err));
    }

    return (
        <main className="flex-1 p-6 space-y-6">
            <div className="bg-[var(--card)] rounded-2xl p-6 shadow-sm">
                <h1 className="text-2xl font-semibold text-[var(--foreground)]">
                    Good morning, Saumya! 🌼
                </h1>
                <p className="text-[var(--muted-foreground)] mt-1">
                    You've got this, one step at a time. ✨
                </p>
            </div>

            <div className="grid grid-cols-4 gap-4">
                <StatCard label="Streak" value="7 days" />
                <StatCard label="Weekly Progress" value="85%" />
                <StatCard label="Focus Hours" value="28h" />
                <StatCard label="Tasks Done" value="24/30" />
            </div>

            <div className="bg-[var(--card)] rounded-2xl p-6 shadow-sm">
                <h2 className="text-lg font-semibold mb-4">Today's Habits</h2>
                <form onSubmit={createHabit} className="flex gap-2 mb-4">
                    <input
                        type="text"
                        placeholder="New habit name"
                        value={newHabitName}
                        onChange={(e) => setNewHabitName(e.target.value)}
                        className="flex-1 rounded-lg border border-[var(--border)] px-3 py-2 text-sm bg-[var(--background)]"
                    />
                    <input
                        type="text"
                        placeholder="Category (optional)"
                        value={newHabitCategory}
                        onChange={(e) => setNewHabitCategory(e.target.value)}
                        className="w-40 rounded-lg border border-[var(--border)] px-3 py-2 text-sm bg-[var(--background)]"
                    />
                    <button
                        type="submit"
                        className="rounded-lg bg-[var(--primary)] text-white px-4 py-2 text-sm font-medium hover:bg-[var(--bloom-primary-dark)] transition-colors"
                    >
                        + Add
                    </button>
                </form>
                {habits.length === 0 ? (
                    <p className="text-[var(--muted-foreground)]">No habits yet — add one!</p>
                ) : (
                    <ul className="space-y-2">
                        {habits.map((habit) => (
                            <li key={habit.id} className="flex items-center justify-between border-b border-[var(--border)] pb-2 last:border-0">
                                <span className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={isCompletedToday(habit.id)}
                                        onChange={() => toggleHabit(habit.id)}
                                        className="rounded"
                                    />
                                    {habit.name}
                                </span>
                                <span className="text-sm text-[var(--muted-foreground)]">{habit.category}</span>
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
        <div className="bg-[var(--card)] rounded-2xl p-4 shadow-sm">
            <p className="text-sm text-[var(--muted-foreground)]">{label}</p>
            <p className="text-xl font-semibold mt-1">{value}</p>
        </div>
    );
}
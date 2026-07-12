"use client";
import { useEffect, useState } from "react";

export default function DashboardContent() {
  const [habits, setHabits] = useState([]);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/habits/")
      .then((res) => res.json())
      .then((data) => setHabits(data))
      .catch((err) => console.error("Error fetching habits:", err));
  }, []);

  return (
    <main className="flex-1 p-6 space-y-6">
      {/* Greeting Card */}
      <div className="bg-[var(--card)] rounded-2xl p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-[var(--foreground)]">
          Good morning, Saumya! 🌼
        </h1>
        <p className="text-[var(--muted-foreground)] mt-1">
          You've got this, one step at a time. ✨
        </p>
      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard label="Streak" value="7 days" />
        <StatCard label="Weekly Progress" value="85%" />
        <StatCard label="Focus Hours" value="28h" />
        <StatCard label="Tasks Done" value="24/30" />
      </div>

      {/* Real Habits from API */}
      <div className="bg-[var(--card)] rounded-2xl p-6 shadow-sm">
        <h2 className="text-lg font-semibold mb-4">My Habits</h2>
        {habits.length === 0 ? (
          <p className="text-[var(--muted-foreground)]">No habits yet — add one!</p>
        ) : (
          <ul className="space-y-2">
            {habits.map((habit) => (
              <li key={habit.id} className="flex items-center justify-between border-b border-[var(--border)] pb-2 last:border-0">
                <span>{habit.name}</span>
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
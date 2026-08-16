"use client";
import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from "recharts";
import { API_URL } from "@/lib/api";

export default function Analytics() {
  const [weeklyHours, setWeeklyHours] = useState([]);
  const [dailyTrend, setDailyTrend] = useState([]);
  const [streaks, setStreaks] = useState([]);
  const [overview, setOverview] = useState(null);

  useEffect(() => {
    fetch(`${API_URL}/analytics/weekly-hours`).then((r) => r.json()).then(setWeeklyHours);
    fetch(`${API_URL}/analytics/daily-trend?days=14`).then((r) => r.json()).then(setDailyTrend);
    fetch(`${API_URL}/analytics/streaks`).then((r) => r.json()).then(setStreaks);
    fetch(`${API_URL}/analytics/overview`).then((r) => r.json()).then(setOverview);
  }, []);

  const totalWeekHours = weeklyHours.reduce((sum, w) => sum + w.hours, 0);

  return (
    <div className="space-y-6">
      <div className="bg-[var(--card)] rounded-3xl p-6 shadow-sm border border-[var(--border)]">
        <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">📊 Analytics</h2>
        <p className="text-sm text-[var(--muted-foreground)] mb-4">
          Target: ~28-32 hrs/week. This week: <span className="font-semibold text-[var(--foreground)]">{totalWeekHours} hrs</span>
        </p>

        {overview && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-2">
            <div className="bg-[var(--background)] rounded-2xl p-3 border border-[var(--border)] text-center">
              <p className="text-xs text-[var(--muted-foreground)]">Habits tracked</p>
              <p className="font-semibold">{overview.total_habits}</p>
            </div>
            <div className="bg-[var(--background)] rounded-2xl p-3 border border-[var(--border)] text-center">
              <p className="text-xs text-[var(--muted-foreground)]">Tasks done</p>
              <p className="font-semibold">{overview.tasks_done}</p>
            </div>
            <div className="bg-[var(--background)] rounded-2xl p-3 border border-[var(--border)] text-center">
              <p className="text-xs text-[var(--muted-foreground)]">Goals active</p>
              <p className="font-semibold">{overview.goals_active}</p>
            </div>
            <div className="bg-[var(--background)] rounded-2xl p-3 border border-[var(--border)] text-center">
              <p className="text-xs text-[var(--muted-foreground)]">Goals achieved</p>
              <p className="font-semibold">{overview.goals_achieved}</p>
            </div>
          </div>
        )}
      </div>

      <div className="bg-[var(--card)] rounded-3xl p-6 shadow-sm border border-[var(--border)]">
        <h3 className="text-sm font-semibold mb-3">Hours by category (last 7 days)</h3>
        {weeklyHours.length === 0 ? (
          <p className="text-sm text-[var(--muted-foreground)]">Log habit durations to see this fill up 🌱</p>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={weeklyHours}>
              <XAxis dataKey="category" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="hours" fill="var(--primary)" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="bg-[var(--card)] rounded-3xl p-6 shadow-sm border border-[var(--border)]">
        <h3 className="text-sm font-semibold mb-3">Daily trend (14 days)</h3>
        {dailyTrend.length === 0 ? (
          <p className="text-sm text-[var(--muted-foreground)]">No data yet</p>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={dailyTrend}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line type="monotone" dataKey="hours" stroke="var(--primary)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="bg-[var(--card)] rounded-3xl p-6 shadow-sm border border-[var(--border)]">
        <h3 className="text-sm font-semibold mb-3">🔥 Current streaks</h3>
        {streaks.length === 0 ? (
          <p className="text-sm text-[var(--muted-foreground)]">No habits yet</p>
        ) : (
          <ul className="space-y-2">
            {streaks.map((s, i) => (
              <li key={i} className="flex justify-between items-center bg-[var(--background)] rounded-2xl px-4 py-2 border border-[var(--border)] text-sm">
                <span>{s.habit} <span className="text-xs text-[var(--muted-foreground)]">({s.category})</span></span>
                <span className="font-semibold">{s.current_streak} 🔥</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
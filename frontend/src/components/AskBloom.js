"use client";
import { useState } from "react";
import { API_URL } from "@/lib/api";

export default function AskBloom() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  function ask(e) {
    e.preventDefault();
    if (!question.trim()) return;
    setLoading(true);
    setAnswer("");

    fetch(`${API_URL}/rag/ask`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    })
      .then((r) => r.json())
      .then((data) => setAnswer(data.answer))
      .catch(() => setAnswer("Something went wrong — check the backend is running."))
      .finally(() => setLoading(false));
  }

  return (
    <div className="bg-[var(--card)] rounded-3xl p-6 shadow-sm border border-[var(--border)]">
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">🔍 Ask Bloom</h2>
      <p className="text-xs text-[var(--muted-foreground)] mb-4">
        Ask anything about your own journal, tasks, goals, or expenses.
      </p>

      <form onSubmit={ask} className="flex gap-2 mb-4">
        <input
          type="text"
          placeholder="e.g. what did I journal about last week?"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          className="flex-1 rounded-full border border-[var(--border)] px-4 py-2 text-sm bg-[var(--background)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-full bg-[var(--primary)] text-white px-5 py-2 text-sm font-medium hover:bg-[var(--bloom-primary-dark)] transition-colors disabled:opacity-50"
        >
          {loading ? "..." : "Ask"}
        </button>
      </form>

      {answer && (
        <div className="bg-[var(--background)] rounded-2xl px-4 py-3 border border-[var(--border)] text-sm">
          {answer}
        </div>
      )}
    </div>
  );
}

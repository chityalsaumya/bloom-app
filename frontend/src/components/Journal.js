"use client";
import { useState, useEffect, useRef } from "react";

// Top 5 shown inline — keep these as the "cutest of the cute"
const TOP_MOODS = ["🎀", "🩷", "🍯", "🌸", "🌱", "🐣"];

// Everything else lives in the popup
const MORE_MOODS = [
  "🐰", "💪", "✨", "🌸", "🌱", "🥺", "😭", "🌷",
  "😌", "🫶", "🌻", "🦋", "🍓", "🌈", "☁️", "🎀",
  "🧸", "🍯", "🌙", "⭐", "💫", "🍀", "🐣", "🩷",
];

export default function Journal() {
  const [entries, setEntries] = useState([]);
  const [text, setText] = useState("");
  const [mood, setMood] = useState("🌸");
  const [isEditing, setIsEditing] = useState(false);
  const [showMorePicker, setShowMorePicker] = useState(false);
  const textareaRef = useRef(null);
  const pickerRef = useRef(null);
  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    fetchEntries();
    window.addEventListener("bloom:refresh", fetchEntries);
  }, []);

  // Close the popup when clicking outside it
  useEffect(() => {
    function handleClickOutside(e) {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        setShowMorePicker(false);
      }
    }
    if (showMorePicker) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [showMorePicker]);

  function fetchEntries() {
    fetch("http://127.0.0.1:8003/journal/")
      .then((res) => res.json())
      .then(setEntries)
      .catch((err) => console.error(err));
  }

  const todayEntry = entries.find((e) => e.date === today);
  const pastEntries = entries.filter((e) => e.date !== today);

  function startNewOrEdit() {
    if (todayEntry) {
      setText(todayEntry.text);
      setMood(todayEntry.mood || "😊");
    } else {
      setText("");
      setMood("😊");
    }
    setIsEditing(true);
  }

  function insertEmoji(emoji) {
    const el = textareaRef.current;
    if (!el) {
      setText((prev) => prev + emoji);
      setMood(emoji);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const newText = text.slice(0, start) + emoji + text.slice(end);
    setText(newText);
    setMood(emoji);
    setShowMorePicker(false);
    setTimeout(() => {
      el.focus();
      el.selectionStart = el.selectionEnd = start + emoji.length;
    }, 0);
  }

  function saveEntry(e) {
    e.preventDefault();
    if (!text.trim()) return;

    fetch("http://127.0.0.1:8003/journal/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: today, text, mood }),
    })
      .then((res) => res.json())
      .then(() => {
        setIsEditing(false);
        fetchEntries();
        window.dispatchEvent(new Event("bloom:refresh"));
      })
      .catch((err) => console.error(err));
  }

  function deleteEntry(id) {
    fetch(`http://127.0.0.1:8003/journal/${id}`, { method: "DELETE" }).then(fetchEntries);
  }

  return (
    <div className="bg-[var(--card)] rounded-3xl p-6 shadow-sm border border-[var(--border)]">
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">📔 My Journal</h2>

      {/* Today's Entry: view mode OR edit mode */}
      {isEditing ? (
        <form onSubmit={saveEntry} className="mb-6">
          <textarea
            ref={textareaRef}
            placeholder="Write it out. Clear your mind. ✨ Tap an emoji below to drop it in!"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            className="w-full rounded-2xl border border-[var(--border)] px-4 py-3 text-sm bg-[var(--background)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] resize-none"
          />

          <div className="flex items-center justify-between mt-3">
            <div className="flex items-center gap-1 flex-wrap relative">
              {TOP_MOODS.map((m) => (
                <button
                  type="button"
                  key={m}
                  onClick={() => insertEmoji(m)}
                  title="Insert into your entry"
                  className="text-xl px-2 py-1 rounded-full hover:bg-[var(--accent)] hover:scale-110 transition-transform"
                >
                  {m}
                </button>
              ))}

              {/* More button */}
              <button
                type="button"
                onClick={() => setShowMorePicker((v) => !v)}
                title="More cute emojis"
                className="text-sm px-2.5 py-1.5 rounded-full border border-[var(--border)] hover:bg-[var(--accent)] hover:scale-105 transition-transform text-[var(--muted-foreground)]"
              >
                ✨ More
              </button>

              {/* Popup picker */}
              {showMorePicker && (
                <div
                  ref={pickerRef}
                  className="absolute bottom-full left-0 mb-2 w-64 bg-[var(--card)] border border-[var(--border)] rounded-2xl shadow-lg p-3 z-10 animate-in fade-in zoom-in-95 duration-150"
                >
                  <p className="text-xs text-[var(--muted-foreground)] mb-2 px-1">Pick a vibe 🌸</p>
                  <div className="grid grid-cols-6 gap-1">
                    {MORE_MOODS.map((m) => (
                      <button
                        type="button"
                        key={m}
                        onClick={() => insertEmoji(m)}
                        className="text-xl p-1.5 rounded-full hover:bg-[var(--accent)] hover:scale-110 transition-transform"
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="rounded-full px-4 py-2 text-sm border border-[var(--border)] hover:bg-[var(--accent)] transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[var(--primary)] text-white px-5 py-2 text-sm font-medium hover:bg-[var(--bloom-primary-dark)] transition-colors"
              >
                {todayEntry ? "Update Entry ✏️" : "Save Entry 🌸"}
              </button>
            </div>
          </div>
        </form>
      ) : todayEntry ? (
        <div className="bg-[var(--background)] rounded-2xl px-4 py-3 border border-[var(--border)] mb-6">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-[var(--muted-foreground)]">Today · {todayEntry.date}</span>
            <button
              onClick={startNewOrEdit}
              className="text-xs px-3 py-1 rounded-full border border-[var(--border)] hover:bg-[var(--accent)] transition-colors"
            >
              ✏️ Edit
            </button>
          </div>
          <p className="text-sm text-[var(--foreground)]">{todayEntry.text}</p>
        </div>
      ) : (
        <button
          onClick={startNewOrEdit}
          className="w-full mb-6 rounded-2xl border-2 border-dashed border-[var(--border)] px-4 py-6 text-sm text-[var(--muted-foreground)] hover:bg-[var(--accent)] hover:text-[var(--foreground)] transition-colors"
        >
          + Write today's entry 🌱
        </button>
      )}

      {/* Past Entries (read-only, soft-deletable, still exist for AI context) */}
      <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
        {pastEntries.length === 0 ? (
          <p className="text-[var(--muted-foreground)] text-center py-2 text-sm">
            Past entries will show up here 🌼
          </p>
        ) : (
          pastEntries.map((entry) => (
            <div
              key={entry.id}
              className="bg-[var(--background)] rounded-2xl px-4 py-3 border border-[var(--border)]"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-[var(--muted-foreground)]">{entry.date}</span>
                <button
                  onClick={() => deleteEntry(entry.id)}
                  className="text-xs text-red-400 hover:text-red-500"
                >
                  🗑️
                </button>
              </div>
              <p className="text-sm text-[var(--foreground)]">{entry.text}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
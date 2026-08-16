"use client";
import { useState, useEffect } from "react";

export default function AICoach() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("http://127.0.0.1:8003/ai-coach/history")
      .then((res) => res.json())
      .then((data) => {
        if (data.length === 0) {
          setMessages([{ sender: "coach", text: "Hi Saumya! 🌸 What would you like to work on today?" }]);
        } else {
          setMessages(data.map((m) => ({ sender: m.sender, text: m.message, time: m.created_at })));
        }
      })
      .catch((err) => console.error("Error loading chat history:", err));
  }, []);

  function sendMessage(e) {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = { sender: "user", text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    fetch("http://127.0.0.1:8003/ai-coach/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: input }),
    })
      .then((res) => res.json())
      .then((data) => {
        setMessages((prev) => [...prev, { sender: "coach", text: data.reply }]);
        setLoading(false);
        window.dispatchEvent(new Event("bloom:refresh"));
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }

  return (
    <div className="bg-[var(--card)] rounded-3xl p-6 shadow-sm border border-[var(--border)] flex flex-col h-[500px]">
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">🤖 AI Coach</h2>

      <div className="flex-1 overflow-y-auto space-y-3 mb-4 pr-1">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`max-w-[80%] px-4 py-2 rounded-2xl text-sm ${
              msg.sender === "user"
                ? "bg-[var(--primary)] text-white ml-auto"
                : "bg-[var(--accent)] text-[var(--foreground)]"
            }`}
          >
            {msg.text}
          </div>
        ))}
        {loading && (
          <div className="bg-[var(--accent)] text-[var(--foreground)] max-w-[60%] px-4 py-2 rounded-2xl text-sm">
            Thinking... 💭
          </div>
        )}
      </div>

      <form onSubmit={sendMessage} className="flex gap-2">
        <input
          type="text"
          placeholder="Ask me anything..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 rounded-full border border-[var(--border)] px-4 py-2 text-sm bg-[var(--background)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
        />
        <button
          type="submit"
          className="rounded-full bg-[var(--primary)] text-white px-5 py-2 text-sm font-medium hover:bg-[var(--bloom-primary-dark)] transition-colors"
        >
          Send
        </button>
      </form>
    </div>
  );
}
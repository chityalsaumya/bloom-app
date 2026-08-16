"use client";
import { useState, useEffect } from "react";
import { API_URL } from "@/lib/api";

export default function Accounts() {
  const [accounts, setAccounts] = useState([]);
  const [name, setName] = useState("");
  const [type, setType] = useState("");

  useEffect(() => {
    fetchAccounts();
    window.addEventListener("bloom:refresh", fetchAccounts);
  }, []);

  function fetchAccounts() {
    fetch(`${API_URL}/accounts/`).then((r) => r.json()).then(setAccounts).catch(console.error);
  }

  function createAccount(e) {
    e.preventDefault();
    if (!name.trim()) return;
    fetch(`${API_URL}/accounts/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, type: type || null }),
    }).then(() => {
      setName(""); setType("");
      fetchAccounts();
    });
  }

  function deleteAccount(id) {
    fetch(`${API_URL}/accounts/${id}`, { method: "DELETE" }).then(fetchAccounts);
  }

  return (
    <div className="bg-[var(--card)] rounded-3xl p-6 shadow-sm border border-[var(--border)]">
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">🏦 Accounts</h2>

      <form onSubmit={createAccount} className="flex gap-2 mb-5">
        <input
          type="text" placeholder="Account name (e.g. HDFC Savings)" value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 rounded-full border border-[var(--border)] px-4 py-2 text-sm bg-[var(--background)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
        />
        <input
          type="text" placeholder="Type (bank/cash/card)" value={type}
          onChange={(e) => setType(e.target.value)}
          className="w-40 rounded-full border border-[var(--border)] px-3 py-2 text-sm bg-[var(--background)]"
        />
        <button type="submit" className="rounded-full bg-[var(--primary)] text-white px-5 py-2 text-sm font-medium hover:bg-[var(--bloom-primary-dark)] transition-colors">
          + Add
        </button>
      </form>

      {accounts.length === 0 ? (
        <p className="text-[var(--muted-foreground)] text-center py-6 text-sm">No accounts yet 🌸</p>
      ) : (
        <ul className="space-y-2">
          {accounts.map((acc) => (
            <li key={acc.id} className="flex items-center justify-between bg-[var(--background)] rounded-2xl px-4 py-3 border border-[var(--border)] hover:shadow-sm transition-shadow">
              <span className="flex items-center gap-3">
                <span className="font-medium">{acc.name}</span>
                {acc.type && (
                  <span className="text-xs bg-[var(--accent)] text-[var(--foreground)] px-2 py-0.5 rounded-full">{acc.type}</span>
                )}
              </span>
              <button onClick={() => deleteAccount(acc.id)} className="text-red-400 hover:text-red-500 text-xs">🗑️</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
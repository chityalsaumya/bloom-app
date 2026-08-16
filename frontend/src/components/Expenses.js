"use client";
import { useState, useEffect } from "react";
import { API_URL } from "@/lib/api";

const TYPES = [
  { key: "expense", label: "Expense" },
  { key: "income", label: "Income" },
  { key: "lent", label: "Lent" },
  { key: "borrowed", label: "Borrowed" },
];

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [stats, setStats] = useState(null);
  const [tab, setTab] = useState("all");

  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [name, setName] = useState("");
  const [type, setType] = useState("expense");
  const [accountId, setAccountId] = useState("");
  const [txnDate, setTxnDate] = useState(new Date().toISOString().split("T")[0]);
  const [returnBy, setReturnBy] = useState("");

  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  useEffect(() => {
    fetchExpenses();
    fetchAccounts();
    fetchStats();
    window.addEventListener("bloom:refresh", () => { fetchExpenses(); fetchStats(); });
  }, []);

  function fetchExpenses() {
    fetch(`${API_URL}/expenses/?month=${month}&year=${year}`).then((r) => r.json()).then(setExpenses).catch(console.error);
  }
  function fetchAccounts() {
    fetch(`${API_URL}/accounts/`).then((r) => r.json()).then(setAccounts).catch(console.error);
  }
  function fetchStats() {
    fetch(`${API_URL}/expenses/stats?month=${month}&year=${year}`).then((r) => r.json()).then(setStats).catch(console.error);
  }

  function createExpense(e) {
    e.preventDefault();
    if (!amount || !category.trim() || !name.trim()) return;

    fetch(`${API_URL}/expenses/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: Math.round(parseFloat(amount) * 100),
        category, name, type,
        account_id: accountId ? parseInt(accountId) : null,
        txn_date: txnDate,
        return_by: returnBy || null,
      }),
    }).then(() => {
      setAmount(""); setCategory(""); setName(""); setReturnBy("");
      fetchExpenses(); fetchStats();
    }).catch(console.error);
  }

  function markReturned(exp) {
    fetch(`${API_URL}/expenses/${exp.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ returned: true, returned_date: new Date().toISOString().split("T")[0] }),
    }).then(() => { fetchExpenses(); fetchStats(); }).catch(console.error);
  }

  function deleteExpense(id) {
    fetch(`${API_URL}/expenses/${id}`, { method: "DELETE" }).then(() => { fetchExpenses(); fetchStats(); });
  }

  const rupees = (paise) => `₹${(paise / 100).toLocaleString("en-IN")}`;

  const filtered = expenses.filter((e) => tab === "all" || e.type === tab);

  return (
    <div className="bg-[var(--card)] rounded-3xl p-6 shadow-sm border border-[var(--border)]">
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">💰 Expenses</h2>

      {/* Monthly stats */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
          <div className="bg-[var(--background)] rounded-2xl p-3 border border-[var(--border)] text-center">
            <p className="text-xs text-[var(--muted-foreground)]">Spent</p>
            <p className="font-semibold">{rupees(stats.total_expense)}</p>
          </div>
          <div className="bg-[var(--background)] rounded-2xl p-3 border border-[var(--border)] text-center">
            <p className="text-xs text-[var(--muted-foreground)]">Income</p>
            <p className="font-semibold">{rupees(stats.total_income)}</p>
          </div>
          <div className="bg-[var(--background)] rounded-2xl p-3 border border-[var(--border)] text-center">
            <p className="text-xs text-[var(--muted-foreground)]">Lent (pending)</p>
            <p className="font-semibold">{rupees(stats.money_lent_out_pending)}</p>
          </div>
          <div className="bg-[var(--background)] rounded-2xl p-3 border border-[var(--border)] text-center">
            <p className="text-xs text-[var(--muted-foreground)]">Borrowed (pending)</p>
            <p className="font-semibold">{rupees(stats.money_borrowed_pending)}</p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {[{ key: "all", label: "All" }, ...TYPES].map((t) => (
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

      {/* New entry form */}
      <form onSubmit={createExpense} className="flex gap-2 mb-5 flex-wrap">
        <input type="number" step="0.01" placeholder="Amount ₹" value={amount} onChange={(e) => setAmount(e.target.value)}
          className="w-28 rounded-full border border-[var(--border)] px-4 py-2 text-sm bg-[var(--background)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]" />
        <input type="text" placeholder="Category" value={category} onChange={(e) => setCategory(e.target.value)}
          className="w-32 rounded-full border border-[var(--border)] px-3 py-2 text-sm bg-[var(--background)]" />
        <input type="text" placeholder="Name / payee" value={name} onChange={(e) => setName(e.target.value)}
          className="flex-1 min-w-[140px] rounded-full border border-[var(--border)] px-3 py-2 text-sm bg-[var(--background)]" />
        <select value={type} onChange={(e) => setType(e.target.value)}
          className="rounded-full border border-[var(--border)] px-3 py-2 text-sm bg-[var(--background)]">
          {TYPES.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
        </select>
        <select value={accountId} onChange={(e) => setAccountId(e.target.value)}
          className="rounded-full border border-[var(--border)] px-3 py-2 text-sm bg-[var(--background)]">
          <option value="">Account</option>
          {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
        <input type="date" value={txnDate} onChange={(e) => setTxnDate(e.target.value)}
          className="rounded-full border border-[var(--border)] px-3 py-2 text-sm bg-[var(--background)]" />
        {(type === "lent" || type === "borrowed") && (
          <input type="date" placeholder="Return by" value={returnBy} onChange={(e) => setReturnBy(e.target.value)}
            className="rounded-full border border-[var(--border)] px-3 py-2 text-sm bg-[var(--background)]" />
        )}
        <button type="submit" className="rounded-full bg-[var(--primary)] text-white px-5 py-2 text-sm font-medium hover:bg-[var(--bloom-primary-dark)] transition-colors">
          + Add
        </button>
      </form>

      {/* List */}
      {filtered.length === 0 ? (
        <p className="text-[var(--muted-foreground)] text-center py-6 text-sm">Nothing here yet 🌸</p>
      ) : (
        <ul className="space-y-2">
          {filtered.map((exp) => (
            <li key={exp.id} className="flex items-center justify-between bg-[var(--background)] rounded-2xl px-4 py-3 border border-[var(--border)] hover:shadow-sm transition-shadow">
              <span className="flex items-center gap-3">
                <span className="font-semibold">{rupees(exp.amount)}</span>
                <span>{exp.name}</span>
                <span className="text-xs bg-[var(--accent)] text-[var(--foreground)] px-2 py-0.5 rounded-full">{exp.category}</span>
                <span className="text-xs bg-[var(--accent)] text-[var(--foreground)] px-2 py-0.5 rounded-full">{exp.type}</span>
              </span>
              <span className="flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
                {exp.txn_date}
                {(exp.type === "lent" || exp.type === "borrowed") && !exp.returned && (
                  <button onClick={() => markReturned(exp)} className="text-[var(--primary)] hover:underline">
                    Mark returned{exp.return_by ? ` (by ${exp.return_by})` : ""}
                  </button>
                )}
                {exp.returned && <span className="text-green-500">✅ returned</span>}
                <button onClick={() => deleteExpense(exp.id)} className="text-red-400 hover:text-red-500">🗑️</button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

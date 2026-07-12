export default function DashboardContent() {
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

      {/* Today's Plan */}
      <div className="bg-[var(--card)] rounded-2xl p-6 shadow-sm">
        <h2 className="text-lg font-semibold mb-4">Today's Plan</h2>
        <ul className="space-y-2">
          <PlanItem label="Workout" time="7:00 AM" />
          <PlanItem label="Learn Python" time="9:00 AM" />
          <PlanItem label="Build AI Project" time="11:00 AM" />
          <PlanItem label="Journal" time="9:30 PM" />
        </ul>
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

function PlanItem({ label, time }) {
  return (
    <li className="flex items-center justify-between border-b border-[var(--border)] pb-2 last:border-0">
      <span className="flex items-center gap-2">
        <input type="checkbox" className="rounded" />
        {label}
      </span>
      <span className="text-sm text-[var(--muted-foreground)]">{time}</span>
    </li>
  );
}
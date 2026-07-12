import { LayoutDashboard, CheckSquare, BookOpen, FolderKanban, PenLine, Target, ListTodo, Bot, Calendar, BarChart3, GitBranch, Share2, Settings } from "lucide-react";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard" },
  { icon: CheckSquare, label: "Habits" },
  { icon: BookOpen, label: "Learning" },
  { icon: FolderKanban, label: "Projects" },
  { icon: PenLine, label: "Journal" },
  { icon: Target, label: "Goals" },
  { icon: ListTodo, label: "Tasks" },
  { icon: Bot, label: "AI Coach" },
  { icon: Calendar, label: "Calendar" },
  { icon: BarChart3, label: "Progress" },
  { icon: GitBranch, label: "GitHub" },
  { icon: Share2, label: "LinkedIn" },
  { icon: Settings, label: "Settings" },
];

export default function Sidebar() {
  return (
    <aside className="w-16 min-h-screen bg-[var(--sidebar)] border-r border-[var(--sidebar-border)] flex flex-col items-center py-6 gap-2">
      <div className="mb-6 text-2xl">🌸</div>
      {navItems.map((item, i) => (
        <button
          key={i}
          title={item.label}
          className="p-2 rounded-lg hover:bg-[var(--accent)] text-[var(--sidebar-foreground)] transition-colors"
        >
          <item.icon size={20} />
        </button>
      ))}
    </aside>
  );
}
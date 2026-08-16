"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, CheckSquare, BookOpen, FolderKanban, PenLine, Target, ListTodo, Bot, Calendar, BarChart3, GitBranch, Share2, Settings, Wallet } from "lucide-react";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/" },
  { icon: CheckSquare, label: "Habits", href: "/habits" },
  { icon: BookOpen, label: "Learning", href: "/learning" },
  { icon: FolderKanban, label: "Projects", href: "/projects" },
  { icon: PenLine, label: "Journal", href: "/journal" },
  { icon: Target, label: "Goals", href: "/goals" },
  { icon: ListTodo, label: "Tasks", href: "/tasks" },
  { icon: Bot, label: "AI Coach", href: "/ai-coach" },
  { icon: BarChart3, label: "Analytics", href: "/analytics" },
  { icon: Wallet, label: "Accounts", href: "/accounts" },
  { icon: Wallet, label: "Expenses", href: "/expenses" },
  { icon: Calendar, label: "Calendar", href: "/calendar" },
  { icon: BarChart3, label: "Progress", href: "/progress" },
  { icon: GitBranch, label: "GitHub", href: "/github" },
  { icon: Share2, label: "LinkedIn", href: "/linkedin" },
  { icon: Settings, label: "Settings", href: "/settings" },


];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-16 min-h-screen bg-[var(--sidebar)] border-r border-[var(--sidebar-border)] flex flex-col items-center py-6 gap-2">
      <div className="mb-6 text-2xl">🌸</div>
      {navItems.map((item, i) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={i}
            href={item.href}
            title={item.label}
            className={`p-2 rounded-lg transition-colors ${
              isActive
                ? "bg-[var(--primary)] text-white"
                : "hover:bg-[var(--accent)] text-[var(--sidebar-foreground)]"
            }`}
          >
            <item.icon size={20} />
          </Link>
        );
      })}
    </aside>
  );
}
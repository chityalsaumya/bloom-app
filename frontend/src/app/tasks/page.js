import Sidebar from "@/components/Sidebar";
import Tasks from "@/components/Tasks";

export default function TasksPage() {
  return (
    <div className="flex min-h-screen bg-[var(--background)]">
      <Sidebar />
      <div className="flex-1 p-6 max-w-2xl mx-auto">
        <Tasks />
      </div>
    </div>
  );
}
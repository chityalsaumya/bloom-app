import Sidebar from "@/components/Sidebar";
import DashboardContent from "@/components/DashboardContent";

export default function HabitsPage() {
  return (
    <div className="flex min-h-screen bg-[var(--background)]">
      <Sidebar />
      <div className="flex-1 p-6">
        <DashboardContent />
      </div>
    </div>
  );
}
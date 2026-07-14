import Sidebar from "@/components/Sidebar";
import Goals from "@/components/Goals";

export default function GoalsPage() {
  return (
    <div className="flex min-h-screen bg-[var(--background)]">
      <Sidebar />
      <div className="flex-1 p-6 max-w-2xl mx-auto">
        <Goals />
      </div>
    </div>
  );
}
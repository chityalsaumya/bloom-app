import Sidebar from "@/components/Sidebar";
import DashboardContent from "@/components/DashboardContent";
import AICoach from "@/components/AICoach";
import AskBloom from "@/components/AskBloom";

export default function Home() {
  return (
    <div className="flex min-h-screen bg-[var(--background)]">
      <Sidebar />
      <div className="flex-1 grid grid-cols-3 gap-6 p-6">
        <div className="col-span-2">
          <DashboardContent />
        </div>
        <div>
          <AICoach />
        </div>
        <div>
          <AskBloom />
        </div>
      </div>
    </div>
  );
}
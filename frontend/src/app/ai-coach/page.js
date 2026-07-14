import Sidebar from "@/components/Sidebar";
import AICoach from "@/components/AICoach";

export default function AICoachPage() {
  return (
    <div className="flex min-h-screen bg-[var(--background)]">
      <Sidebar />
      <div className="flex-1 p-6 max-w-2xl mx-auto">
        <AICoach />
      </div>
    </div>
  );
}
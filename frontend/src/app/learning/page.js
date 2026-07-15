import Sidebar from "@/components/Sidebar";
import Learning from "@/components/Learning";

export default function LearningPage() {
  return (
    <div className="flex min-h-screen bg-[var(--background)]">
      <Sidebar />
      <div className="flex-1 p-6 max-w-2xl mx-auto">
        <Learning />
      </div>
    </div>
  );
}
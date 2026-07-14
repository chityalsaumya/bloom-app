import Sidebar from "@/components/Sidebar";
import Journal from "@/components/Journal";

export default function JournalPage() {
  return (
    <div className="flex min-h-screen bg-[var(--background)]">
      <Sidebar />
      <div className="flex-1 p-6">
        <Journal />
      </div>
    </div>
  );
}
import Sidebar from "@/components/Sidebar";
import Analytics from "@/components/Analytics";

export default function AnalyticsPage() {
  return (
    <div className="flex min-h-screen bg-[var(--background)]">
      <Sidebar />
      <div className="flex-1 p-6 max-w-2xl mx-auto">
        <Analytics />
      </div>
    </div>
  );
}
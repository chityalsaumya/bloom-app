import Sidebar from "@/components/Sidebar";
import Accounts from "@/components/Accounts";

export default function AccountsPage() {
  return (
    <div className="flex min-h-screen bg-[var(--background)]">
      <Sidebar />
      <div className="flex-1 p-6 max-w-2xl mx-auto">
        <Accounts />
      </div>
    </div>
  );
}
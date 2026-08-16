import Sidebar from "@/components/Sidebar";
import Expenses from "@/components/Expenses";

export default function ExpensesPage() {
  return (
    <div className="flex min-h-screen bg-[var(--background)]">
      <Sidebar />
      <div className="flex-1 p-6 max-w-2xl mx-auto">
        <Expenses />
      </div>
    </div>
  );
}
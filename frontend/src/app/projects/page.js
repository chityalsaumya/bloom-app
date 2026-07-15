import Sidebar from "@/components/Sidebar";
import Projects from "@/components/Projects";

export default function ProjectsPage() {
  return (
    <div className="flex min-h-screen bg-[var(--background)]">
      <Sidebar />
      <div className="flex-1 p-6 max-w-2xl mx-auto">
        <Projects />
      </div>
    </div>
  );
}
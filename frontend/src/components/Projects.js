"use client";
import { useState, useEffect } from "react";
import { API_URL } from "@/lib/api";

const STATUS_STYLES = {
  planning: "bg-yellow-100 text-yellow-700",
  in_progress: "bg-[var(--accent)] text-[var(--foreground)]",
  completed: "bg-green-100 text-green-700",
};

const STATUS_LABELS = {
  planning: "Planning",
  in_progress: "In Progress",
  completed: "Completed",
};

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [name, setName] = useState("");
  const [techStack, setTechStack] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editProgress, setEditProgress] = useState(0);
  const [editStatus, setEditStatus] = useState("planning");

  useEffect(() => {
    fetchProjects();
    window.addEventListener("bloom:refresh", fetchProjects);
  }, []);

  function fetchProjects() {
    fetch(`${API_URL}/projects/`)
      .then((res) => res.json())
      .then(setProjects)
      .catch((err) => console.error(err));
  }

  function createProject(e) {
    e.preventDefault();
    if (!name.trim()) return;

    fetch(`${API_URL}/projects/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        tech_stack: techStack || null,
        status: "planning",
        progress_percent: 0,
      }),
    })
      .then(() => {
        setName("");
        setTechStack("");
        fetchProjects();
      })
      .catch((err) => console.error(err));
  }

  function startEdit(project) {
    setEditingId(project.id);
    setEditProgress(project.progress_percent);
    setEditStatus(project.status);
  }

  function saveEdit(projectId) {
    const status = editProgress >= 100 ? "completed" : editStatus === "planning" && editProgress > 0 ? "in_progress" : editStatus;

    fetch(`${API_URL}/projects/${projectId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ progress_percent: editProgress, status }),
    })
      .then(() => {
        setEditingId(null);
        fetchProjects();
        window.dispatchEvent(new Event("bloom:refresh"));
      })
      .catch((err) => console.error(err));
  }

  function deleteProject(id) {
    fetch(`${API_URL}/projects/${id}`, { method: "DELETE" }).then(fetchProjects);
  }

  return (
    <div className="bg-[var(--card)] rounded-3xl p-6 shadow-sm border border-[var(--border)]">
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">🗂️ My Projects</h2>
      <p className="text-xs text-[var(--muted-foreground)] mb-4">Build. Learn. Ship. Repeat. ✨</p>

      {/* New Project Form */}
      <form onSubmit={createProject} className="flex gap-2 mb-5 flex-wrap">
        <input
          type="text"
          placeholder="Project name..."
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 min-w-[140px] rounded-full border border-[var(--border)] px-4 py-2 text-sm bg-[var(--background)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
        />
        <input
          type="text"
          placeholder="Tech stack (e.g. FastAPI, Next.js)"
          value={techStack}
          onChange={(e) => setTechStack(e.target.value)}
          className="flex-1 min-w-[160px] rounded-full border border-[var(--border)] px-4 py-2 text-sm bg-[var(--background)]"
        />
        <button
          type="submit"
          className="rounded-full bg-[var(--primary)] text-white px-5 py-2 text-sm font-medium hover:bg-[var(--bloom-primary-dark)] transition-colors"
        >
          + New Project
        </button>
      </form>

      {/* Projects List */}
      {projects.length === 0 ? (
        <p className="text-[var(--muted-foreground)] text-center py-6 text-sm">
          No projects yet — start building! 🌱
        </p>
      ) : (
        <div className="space-y-3">
          {projects.map((project) => (
            <div
              key={project.id}
              className="bg-[var(--background)] rounded-2xl px-4 py-3 border border-[var(--border)]"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium">{project.name}</span>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-3 py-1 rounded-full ${STATUS_STYLES[project.status]}`}>
                    {STATUS_LABELS[project.status]}
                  </span>
                  <button onClick={() => deleteProject(project.id)} className="text-xs text-red-400 hover:text-red-500">
                    🗑️
                  </button>
                </div>
              </div>

              {project.tech_stack && (
                <p className="text-xs text-[var(--muted-foreground)] mb-2">{project.tech_stack}</p>
              )}

              {editingId === project.id ? (
                <div className="flex items-center gap-2 mt-2">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={editProgress}
                    onChange={(e) => setEditProgress(Number(e.target.value))}
                    className="flex-1 accent-[var(--primary)]"
                  />
                  <span className="text-xs w-10 text-right">{editProgress}%</span>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="text-xs rounded-full border border-[var(--border)] px-2 py-1 bg-[var(--card)]"
                  >
                    <option value="planning">Planning</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                  <button onClick={() => saveEdit(project.id)} className="text-xs bg-[var(--primary)] text-white px-3 py-1 rounded-full">
                    Save
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-2 rounded-full bg-[var(--border)] overflow-hidden">
                    <div
                      className="h-full bg-[var(--primary)] transition-all duration-300"
                      style={{ width: `${project.progress_percent}%` }}
                    />
                  </div>
                  <span className="text-xs text-[var(--muted-foreground)] w-10 text-right">
                    {project.progress_percent}%
                  </span>
                  <button
                    onClick={() => startEdit(project)}
                    className="text-xs px-2 py-1 rounded-full border border-[var(--border)] hover:bg-[var(--accent)]"
                  >
                    ✏️
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
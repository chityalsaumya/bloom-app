"use client";
import { useState, useEffect } from "react";
import { API_URL } from "@/lib/api";

const CATEGORIES = ["All", "Python", "AI/ML", "Java", "Other"];

export default function Learning() {
  const [courses, setCourses] = useState([]);
  const [filter, setFilter] = useState("All");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Python");
  const [editingId, setEditingId] = useState(null);
  const [editProgress, setEditProgress] = useState(0);

  useEffect(() => {
    fetchCourses();
    window.addEventListener("bloom:refresh", fetchCourses);
  }, []);

  function fetchCourses() {
    fetch(`${API_URL}/learning/`)
      .then((res) => res.json())
      .then(setCourses)
      .catch((err) => console.error(err));
  }

  function createCourse(e) {
    e.preventDefault();
    if (!name.trim()) return;

    fetch(`${API_URL}/learning/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, category, level: "Beginner", progress_percent: 0 }),
    })
      .then(() => {
        setName("");
        fetchCourses();
      })
      .catch((err) => console.error(err));
  }

  function setAsCurrent(courseId) {
    // unset any existing "current" course, then set this one
    Promise.all(
      courses.filter((c) => c.is_current).map((c) =>
        fetch(`${API_URL}/learning/${c.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ is_current: false }),
        })
      )
    ).then(() => {
      fetch(`${API_URL}/learning/${courseId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_current: true }),
      }).then(() => {
        fetchCourses();
        window.dispatchEvent(new Event("bloom:refresh"));
      });
    });
  }

  function updateProgress(course, delta) {
    const newProgress = Math.max(0, Math.min(100, course.progress_percent + delta));
    fetch(`${API_URL}/learning/${course.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ progress_percent: newProgress }),
    }).then(() => {
      fetchCourses();
      window.dispatchEvent(new Event("bloom:refresh"));
    });
  }

  function deleteCourse(id) {
    fetch(`${API_URL}/learning/${id}`, { method: "DELETE" }).then(fetchCourses);
  }

  const currentCourse = courses.find((c) => c.is_current);
  const filteredCourses = courses.filter((c) => filter === "All" || c.category === filter);

  return (
    <div className="bg-[var(--card)] rounded-3xl p-6 shadow-sm border border-[var(--border)]">
      <h2 className="text-lg font-semibold mb-1 flex items-center gap-2">📚 Learning Hub</h2>
      <p className="text-xs text-[var(--muted-foreground)] mb-4">Never stop learning, Saumya! 💜</p>

      {/* Continue Learning highlight card */}
      {currentCourse && (
        <div className="bg-[var(--accent)] rounded-2xl p-4 mb-5">
          <p className="text-xs text-[var(--muted-foreground)] mb-1">Continue Learning</p>
          <p className="text-sm font-semibold mb-2">{currentCourse.name}</p>
          <p className="text-xs text-[var(--muted-foreground)] mb-2">{currentCourse.level}</p>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-2 rounded-full bg-[var(--border)] overflow-hidden">
              <div
                className="h-full bg-[var(--primary)] transition-all duration-300"
                style={{ width: `${currentCourse.progress_percent}%` }}
              />
            </div>
            <span className="text-xs w-10 text-right">{currentCourse.progress_percent}%</span>
          </div>
        </div>
      )}

      {/* Category tabs */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`text-xs px-4 py-1.5 rounded-full transition-colors ${
              filter === cat ? "bg-[var(--primary)] text-white" : "border border-[var(--border)] hover:bg-[var(--accent)]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* New course form */}
      <form onSubmit={createCourse} className="flex gap-2 mb-5">
        <input
          type="text"
          placeholder="New course/topic..."
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 rounded-full border border-[var(--border)] px-4 py-2 text-sm bg-[var(--background)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-full border border-[var(--border)] px-3 py-2 text-sm bg-[var(--background)]"
        >
          {CATEGORIES.filter((c) => c !== "All").map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-full bg-[var(--primary)] text-white px-5 py-2 text-sm font-medium hover:bg-[var(--bloom-primary-dark)] transition-colors"
        >
          + Add
        </button>
      </form>

      {/* Course list */}
      {filteredCourses.length === 0 ? (
        <p className="text-[var(--muted-foreground)] text-center py-6 text-sm">
          No courses in this category yet — add one! 🌱
        </p>
      ) : (
        <div className="space-y-3">
          {filteredCourses.map((course) => (
            <div key={course.id} className="bg-[var(--background)] rounded-2xl px-4 py-3 border border-[var(--border)]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium flex items-center gap-2">
                  {course.is_current && "⭐"} {course.name}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-[var(--accent)] px-2 py-0.5 rounded-full">{course.level}</span>
                  <button onClick={() => deleteCourse(course.id)} className="text-xs text-red-400 hover:text-red-500">
                    🗑️
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 mb-2">
                <div className="flex-1 h-2 rounded-full bg-[var(--border)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--primary)] transition-all duration-300"
                    style={{ width: `${course.progress_percent}%` }}
                  />
                </div>
                <span className="text-xs w-10 text-right">{course.progress_percent}%</span>
              </div>

              <div className="flex gap-1">
                <button onClick={() => updateProgress(course, -10)} className="text-xs px-2 py-0.5 rounded-full border border-[var(--border)] hover:bg-[var(--accent)]">
                  −10%
                </button>
                <button onClick={() => updateProgress(course, 10)} className="text-xs px-2 py-0.5 rounded-full border border-[var(--border)] hover:bg-[var(--accent)]">
                  +10%
                </button>
                {!course.is_current && (
                  <button onClick={() => setAsCurrent(course.id)} className="text-xs px-2 py-0.5 rounded-full bg-[var(--accent)] hover:bg-[var(--primary)] hover:text-white transition-colors">
                    ⭐ Set as Current
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
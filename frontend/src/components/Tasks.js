"use client";
import { useState, useEffect } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { API_URL } from "@/lib/api";

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all"); // all | today | upcoming — applies to Pending column only
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [category, setCategory] = useState("");

  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    fetchTasks();
    window.addEventListener("bloom:refresh", fetchTasks);
  }, []);

  function fetchTasks() {
    fetch(`${API_URL}/tasks/`).then((res) => res.json()).then(setTasks).catch(console.error);
  }

  function createTask(e) {
    e.preventDefault();
    if (!title.trim()) return;
    fetch(`${API_URL}/tasks/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, due_date: dueDate || null, category: category || null, completed: false }),
    }).then(() => {
      setTitle(""); setDueDate(""); setCategory("");
      fetchTasks();
    });
  }

  function setCompleted(taskId, completed) {
    fetch(`${API_URL}/tasks/${taskId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed }),
    }).then(() => {
      fetchTasks();
      window.dispatchEvent(new Event("bloom:refresh"));
    });
  }

  function deleteTask(id) {
    fetch(`${API_URL}/tasks/${id}`, { method: "DELETE" }).then(fetchTasks);
  }

  function onDragEnd(result) {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId) return;
    setCompleted(parseInt(draggableId), destination.droppableId === "done");
  }

  const allPending = tasks.filter((t) => !t.completed);
  const pending = allPending.filter((t) => {
    if (filter === "today") return t.due_date === today;
    if (filter === "upcoming") return t.due_date && t.due_date > today;
    return true; // "all"
  });
  const done = tasks.filter((t) => t.completed);

  const filterCounts = {
    today: allPending.filter((t) => t.due_date === today).length,
    upcoming: allPending.filter((t) => t.due_date && t.due_date > today).length,
  };

  return (
    <div className="bg-[var(--card)] rounded-3xl p-6 shadow-sm border border-[var(--border)]">
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">📝 My Tasks</h2>

      <form onSubmit={createTask} className="flex gap-2 mb-5 flex-wrap">
        <input type="text" placeholder="New task..." value={title} onChange={(e) => setTitle(e.target.value)}
          className="flex-1 min-w-[140px] rounded-full border border-[var(--border)] px-4 py-2 text-sm bg-[var(--background)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]" />
        <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)}
          className="rounded-full border border-[var(--border)] px-3 py-2 text-sm bg-[var(--background)]" />
        <input type="text" placeholder="Category" value={category} onChange={(e) => setCategory(e.target.value)}
          className="w-28 rounded-full border border-[var(--border)] px-3 py-2 text-sm bg-[var(--background)]" />
        <button type="submit" className="rounded-full bg-[var(--primary)] text-white px-5 py-2 text-sm font-medium hover:bg-[var(--bloom-primary-dark)] transition-colors">
          + Add
        </button>
      </form>

      {/* Filter tabs — only affect the Pending column */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {[
          { key: "all", label: `All (${allPending.length})` },
          { key: "today", label: `Today (${filterCounts.today})` },
          { key: "upcoming", label: `Upcoming (${filterCounts.upcoming})` },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`text-xs px-4 py-1.5 rounded-full transition-colors ${
              filter === f.key ? "bg-[var(--primary)] text-white" : "border border-[var(--border)] hover:bg-[var(--accent)]"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid grid-cols-2 gap-4">
          <Column id="pending" title={`Pending (${pending.length})`} tasks={pending} today={today} onDelete={deleteTask} />
          <Column id="done" title={`Done (${done.length})`} tasks={done} today={today} onDelete={deleteTask} />
        </div>
      </DragDropContext>
    </div>
  );
}

function Column({ id, title, tasks, today, onDelete }) {
  return (
    <div>
      <p className="text-xs font-semibold text-[var(--muted-foreground)] mb-2 px-1">{title}</p>
      <Droppable droppableId={id}>
        {(provided, snapshot) => (
          <ul
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`space-y-2 min-h-[80px] rounded-2xl p-2 transition-colors ${
              snapshot.isDraggingOver ? "bg-[var(--accent)]" : ""
            }`}
          >
            {tasks.length === 0 && (
              <p className="text-[var(--muted-foreground)] text-center py-4 text-xs">
                {id === "done" ? "Nothing here yet — drag a task in! 💪" : "All clear! 🌸"}
              </p>
            )}
            {tasks.map((task, index) => (
              <Draggable key={task.id} draggableId={String(task.id)} index={index}>
                {(provided, snapshot) => (
                  <li
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    className={`bg-[var(--background)] rounded-2xl px-3 py-2 border border-[var(--border)] text-sm ${
                      snapshot.isDragging ? "shadow-lg" : "hover:shadow-sm"
                    } transition-shadow cursor-grab active:cursor-grabbing`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={id === "done" ? "line-through text-[var(--muted-foreground)]" : ""}>
                        {task.title}
                      </span>
                      <button onClick={() => onDelete(task.id)} className="text-xs text-red-400 hover:text-red-500 ml-2">
                        🗑️
                      </button>
                    </div>
                    <div className="flex gap-2 mt-1">
                      {task.category && (
                        <span className="text-xs bg-[var(--accent)] text-[var(--foreground)] px-2 py-0.5 rounded-full">
                          {task.category}
                        </span>
                      )}
                      {task.due_date && (
                        <span className={`text-xs ${task.due_date < today && !task.completed ? "text-red-400" : "text-[var(--muted-foreground)]"}`}>
                          {task.due_date < today && !task.completed ? "⚠️ Overdue" : task.due_date}
                        </span>
                      )}
                    </div>
                  </li>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </ul>
        )}
      </Droppable>
    </div>
  );
}
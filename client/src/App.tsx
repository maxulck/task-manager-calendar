import { FormEvent, useEffect, useMemo, useState } from "react";
import { CalendarDays, Check, ChevronLeft, ChevronRight, Plus, Trash2, X } from "lucide-react";
import { createTask, deleteTask, getTasks, toggleTask, updateTask } from "./api";
import { addMonths, buildCalendarDays, formatReadableDate, getMonthTitle, getWeekDays, toDateKey, toMonthKey } from "./dateUtils";
import { Task, TaskStatus } from "./types";

type Filter = TaskStatus | "all";

interface FormState {
  title: string;
  description: string;
}

const emptyForm: FormState = {
  title: "",
  description: ""
};

function App() {
  const [currentMonth, setCurrentMonth] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(() => toDateKey(new Date()));
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const monthKey = toMonthKey(currentMonth);
  const calendarDays = useMemo(() => buildCalendarDays(currentMonth), [currentMonth]);
  const weekdays = useMemo(() => getWeekDays(), []);

  useEffect(() => {
    let isMounted = true;

    setIsLoading(true);
    getTasks({ month: monthKey, status: filter })
      .then((data) => {
        if (isMounted) {
          setTasks(data);
          setError("");
        }
      })
      .catch((err: Error) => {
        if (isMounted) setError(err.message);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [monthKey, filter]);

  const tasksByDate = useMemo(() => {
    return tasks.reduce<Record<string, Task[]>>((acc, task) => {
      acc[task.date] = [...(acc[task.date] ?? []), task];
      return acc;
    }, {});
  }, [tasks]);

  const selectedTasks = tasksByDate[selectedDate] ?? [];
  const pendingCount = tasks.filter((task) => task.status === "pending").length;
  const completedCount = tasks.filter((task) => task.status === "completed").length;

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  async function refreshTasks() {
    const data = await getTasks({ month: monthKey, status: filter });
    setTasks(data);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.title.trim()) return;

    try {
      if (editingId) {
        await updateTask(editingId, {
          title: form.title,
          description: form.description,
          date: selectedDate
        });
      } else {
        await createTask({
          title: form.title,
          description: form.description,
          date: selectedDate
        });
      }

      resetForm();
      await refreshTasks();
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar la tarea");
    }
  }

  async function handleToggle(taskId: string) {
    try {
      await toggleTask(taskId);
      await refreshTasks();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo actualizar la tarea");
    }
  }

  async function handleDelete(taskId: string) {
    try {
      await deleteTask(taskId);
      await refreshTasks();
      if (editingId === taskId) resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo eliminar la tarea");
    }
  }

  function startEditing(task: Task) {
    setSelectedDate(task.date);
    setForm({
      title: task.title,
      description: task.description
    });
    setEditingId(task._id);
  }

  return (
    <main className="app-shell">
      <section className="topbar" aria-label="Resumen del administrador de tareas">
        <div>
          <p className="eyebrow">Proyecto 2</p>
          <h1>Task Manager</h1>
        </div>
        <div className="stats">
          <span>{tasks.length} tareas</span>
          <span>{pendingCount} pendientes</span>
          <span>{completedCount} completadas</span>
        </div>
      </section>

      <section className="workspace">
        <div className="calendar-panel">
          <div className="calendar-header">
            <button type="button" className="icon-button" onClick={() => setCurrentMonth(addMonths(currentMonth, -1))} aria-label="Mes anterior">
              <ChevronLeft size={18} />
            </button>
            <div>
              <p className="eyebrow">Calendario</p>
              <h2>{getMonthTitle(currentMonth)}</h2>
            </div>
            <button type="button" className="icon-button" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} aria-label="Mes siguiente">
              <ChevronRight size={18} />
            </button>
          </div>

          <div className="filters" aria-label="Filtros de tareas">
            <button type="button" className={filter === "all" ? "active" : ""} onClick={() => setFilter("all")}>
              Todas
            </button>
            <button type="button" className={filter === "pending" ? "active" : ""} onClick={() => setFilter("pending")}>
              Pendientes
            </button>
            <button type="button" className={filter === "completed" ? "active" : ""} onClick={() => setFilter("completed")}>
              Completadas
            </button>
          </div>

          <div className="weekday-grid">
            {weekdays.map((weekday) => (
              <span key={weekday}>{weekday}</span>
            ))}
          </div>

          <div className="calendar-grid">
            {calendarDays.map((day) => {
              const dayTasks = tasksByDate[day.date] ?? [];
              const isSelected = selectedDate === day.date;

              return (
                <button
                  type="button"
                  key={day.date}
                  className={`day-cell ${day.isCurrentMonth ? "" : "muted"} ${day.isToday ? "today" : ""} ${isSelected ? "selected" : ""}`}
                  onClick={() => setSelectedDate(day.date)}
                >
                  <span className="day-number">{day.dayNumber}</span>
                  <span className="task-dots">
                    {dayTasks.slice(0, 4).map((task) => (
                      <span key={task._id} className={task.status} title={task.title} />
                    ))}
                  </span>
                  {dayTasks.length > 0 && <span className="task-count">{dayTasks.length}</span>}
                </button>
              );
            })}
          </div>
        </div>

        <aside className="task-panel">
          <div className="selected-day">
            <CalendarDays size={20} />
            <div>
              <p className="eyebrow">Dia seleccionado</p>
              <h2>{formatReadableDate(selectedDate)}</h2>
            </div>
          </div>

          <form className="task-form" onSubmit={handleSubmit}>
            <label>
              Titulo
              <input
                value={form.title}
                onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
                placeholder="Ej: estudiar TypeScript"
                maxLength={120}
              />
            </label>
            <label>
              Descripcion
              <textarea
                value={form.description}
                onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                placeholder="Detalles opcionales"
                rows={3}
                maxLength={600}
              />
            </label>
            <div className="form-actions">
              <button type="submit" className="primary-button">
                {editingId ? <Check size={18} /> : <Plus size={18} />}
                {editingId ? "Guardar" : "Agregar"}
              </button>
              {editingId && (
                <button type="button" className="ghost-button" onClick={resetForm}>
                  <X size={18} />
                  Cancelar
                </button>
              )}
            </div>
          </form>

          {error && <p className="error-message">{error}</p>}
          {isLoading && <p className="empty-message">Cargando tareas...</p>}

          <div className="task-list">
            {!isLoading && selectedTasks.length === 0 && <p className="empty-message">No hay tareas para este dia.</p>}
            {selectedTasks.map((task) => (
              <article key={task._id} className={`task-card ${task.status}`}>
                <button type="button" className="status-button" onClick={() => handleToggle(task._id)} aria-label="Cambiar estado">
                  <Check size={16} />
                </button>
                <button type="button" className="task-content" onClick={() => startEditing(task)}>
                  <strong>{task.title}</strong>
                  {task.description && <span>{task.description}</span>}
                </button>
                <button type="button" className="icon-button danger" onClick={() => handleDelete(task._id)} aria-label="Eliminar tarea">
                  <Trash2 size={17} />
                </button>
              </article>
            ))}
          </div>
        </aside>
      </section>
    </main>
  );
}

export default App;

import { useState, useEffect } from "react";

import { getTodos, createTodo, updateTodo, deleteTodo } from "./api/todos.js";

import "./App.css";

function App() {
  // 1. STATES
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  const [busyIds, setBusyIds] = useState([]);

  // 2. GET TODOS
  useEffect(() => {
    async function fetchTodos() {
      try {
        setLoading(true);
        setError("");

        const data = await getTodos();

        setTodos(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchTodos();
  }, []);

  // 3. ADD TODO
  async function handleAddTodo(e) {
    e.preventDefault();

    const trimmedTitle = title.trim();

    if (!trimmedTitle) return;

    try {
      setSaving(true);
      setError("");

      const newTodo = await createTodo(trimmedTitle);

      setTodos((prev) => [newTodo, ...prev]);

      setTitle("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  // 4. TOGGLE TODO
  async function handleToggleTodo(todo) {
    if (busyIds.includes(todo.id)) return;

    try {
      setBusyIds((prev) => [...prev, todo.id]);
      setError("");

      const updated = await updateTodo(todo.id, {
        ...todo,
        completed: !todo.completed,
      });

      setTodos((prev) =>
        prev.map((item) => (item.id === todo.id ? updated : item)),
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyIds((prev) => prev.filter((id) => id !== todo.id));
    }
  }

  // 5. DELETE TODO
  async function handleDeleteTodo(id) {
    if (busyIds.includes(id)) return;

    try {
      setBusyIds((prev) => [...prev, id]);
      setError("");

      await deleteTodo(id);

      setTodos((prev) => prev.filter((todo) => todo.id !== id));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyIds((prev) => prev.filter((itemId) => itemId !== id));
    }
  }

  // 6. FILTER TODOS
  const filteredTodos = todos.filter((todo) => {
    if (filter === "completed") {
      return todo.completed;
    }

    if (filter === "pending") {
      return !todo.completed;
    }

    return true;
  });

  // 7. STATISTICS
  const totalCount = todos.length;

  const completedCount = todos.filter((todo) => todo.completed).length;

  const pendingCount = totalCount - completedCount;

  const progress =
    totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  // 8. UI
  return (
    <div className="app-container">
      <div className="todo-card">
        {/* HEADER */}
        <header className="header">
          <span className="header-label">MY PRODUCTIVITY</span>

          <h1>My Todo List</h1>

          <p>Organize your day, one task at a time.</p>
        </header>

        {/* ADD TODO */}
        <form className="todo-form" onSubmit={handleAddTodo}>
          <input
            type="text"
            placeholder="What needs to be done?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={saving}
          />

          <button type="submit" disabled={saving}>
            {saving ? "Adding..." : "+ Add Task"}
          </button>
        </form>

        {/* ERROR */}
        {error && (
          <div className="error-message" role="alert">
            <span>{error}</span>

            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Close error"
            >
              ×
            </button>
          </div>
        )}

        {/* STATISTICS */}
        <section className="stats">
          <div className="stat-box">
            <span>Total Tasks</span>
            <h3>{totalCount}</h3>
          </div>

          <div className="stat-box">
            <span>Completed</span>
            <h3>{completedCount}</h3>
          </div>

          <div className="stat-box">
            <span>Pending</span>
            <h3>{pendingCount}</h3>
          </div>
        </section>

        {/* PROGRESS */}
        <section className="progress-section">
          <div className="progress-info">
            <span>Daily Progress</span>
            <strong>{progress}%</strong>
          </div>

          <div className="progress-track">
            <div className="progress-bar" style={{ width: `${progress}%` }} />
          </div>
        </section>

        {/* FILTER */}
        <section className="filter-section">
          <div className="section-heading">
            <h2>Your Tasks</h2>
            <span>{filteredTodos.length} tasks</span>
          </div>

          <div className="filter-buttons">
            <button
              type="button"
              className={filter === "all" ? "active" : ""}
              onClick={() => setFilter("all")}
            >
              All
            </button>

            <button
              type="button"
              className={filter === "pending" ? "active" : ""}
              onClick={() => setFilter("pending")}
            >
              Pending
            </button>

            <button
              type="button"
              className={filter === "completed" ? "active" : ""}
              onClick={() => setFilter("completed")}
            >
              Completed
            </button>
          </div>
        </section>

        {/* TODO LIST */}
        <section className="todo-list">
          {loading ? (
            <p className="message">Loading tasks...</p>
          ) : filteredTodos.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">✓</span>
              <h3>No tasks found</h3>
              <p>Add a new task to get started.</p>
            </div>
          ) : (
            filteredTodos.map((todo) => (
              <div className="todo-item" key={todo.id}>
                <label className="todo-content">
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    disabled={busyIds.includes(todo.id)}
                    onChange={() => handleToggleTodo(todo)}
                  />

                  <span className={todo.completed ? "completed" : ""}>
                    {todo.title}
                  </span>
                </label>

                <button
                  type="button"
                  className="delete-button"
                  disabled={busyIds.includes(todo.id)}
                  onClick={() => handleDeleteTodo(todo.id)}
                >
                  {busyIds.includes(todo.id) ? "Please wait..." : "Delete"}
                </button>
              </div>
            ))
          )}
        </section>

        {/* FOOTER */}
        <footer className="footer">Built with React + JSON Server</footer>
      </div>
    </div>
  );
}

export default App;
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const API = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/+$/, "");

async function request(path, options) {
    const response = await fetch(API + path, options);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Request failed");
    return data;
}

function Status({ label, status, description }) {
    return (
        <section className="status-card">
            <div className="status-heading">
                <span>{label}</span>
                <span className={"status-dot " + status} />
            </div>
            <strong>{status === "online" ? "Connected" : status === "checking" ? "Checking…" : "Offline"}</strong>
            <p>{description}</p>
        </section>
    );
}

function App() {
    const [health, setHealth] = useState("checking");
    const [db, setDb] = useState("checking");
    const [todos, setTodos] = useState([]);
    const [title, setTitle] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    async function refresh() {
        setLoading(true);
        setError("");
        setHealth("checking");
        setDb("checking");
        const [h, d, t] = await Promise.allSettled([
            request("/api/health"),
            request("/api/db"),
            request("/api/todos")
        ]);
        setHealth(h.status === "fulfilled" && h.value.status === "ok" ? "online" : "offline");
        setDb(d.status === "fulfilled" && d.value.status === "connected" ? "online" : "offline");
        if (t.status === "fulfilled" && Array.isArray(t.value)) {
            setTodos(t.value);
        } else {
            setError("Could not load tasks. Check the backend and MongoDB connection, then refresh.");
        }
        setLoading(false);
    }

    useEffect(() => { refresh(); }, []);

    async function addTodo(event) {
        event.preventDefault();
        if (!title.trim()) return;
        setSaving(true);
        setError("");
        setNotice("");
        try {
            const todo = await request("/api/todos", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title: title.trim() })
            });
            setTodos(previous => [...previous, todo]);
            setTitle("");
            setNotice("Task saved to MongoDB.");
        } catch (err) {
            setError(err.message === "Failed to fetch" ? "Unable to reach the backend. Try again." : err.message);
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="shell">
            <header className="header">
                <div className="brand"><span className="brand-mark">L<span>10</span></span><span>Task Board</span></div>
                <span className="course">CSE343 · Lab 10</span>
            </header>
            <main>
                <div className="hero">
                    <div>
                        <h1>Your tasks</h1>
                        <p>View and add tasks stored in the MongoDB database.</p>
                    </div>
                    <button className="secondary" onClick={refresh} disabled={loading}>{loading ? "Refreshing…" : "Refresh status"}</button>
                </div>
                <div className="statuses">
                    <Status label="Express backend" status={health} description="API health check · /api/health" />
                    <Status label="MongoDB" status={db} description="Database connection · /api/db" />
                </div>
                <section className="tasks">
                    <div className="task-heading">
                        <h2>Task list</h2>
                        <span className="count">{todos.length} {todos.length === 1 ? "task" : "tasks"}</span>
                    </div>
                    <form className="form" onSubmit={addTodo}>
                        <label className="sr-only" htmlFor="title">New task</label>
                        <input id="title" placeholder="Enter a new task" value={title} onChange={e => setTitle(e.target.value)} maxLength={160} required />
                        <button className="primary" type="submit" disabled={saving || db !== "online" || !title.trim()}>{saving ? "Saving…" : "Add task"}</button>
                    </form>
                    {error && <p role="alert" className="error">{error}</p>}
                    {notice && <p role="status" className="notice">{notice}</p>}
                    {loading ? <p className="empty">Loading tasks…</p> : todos.length === 0 ? <p className="empty">No tasks yet. Add your first task above.</p> :
                        <ul>
                            {todos.map(todo => <li key={todo._id}><span className="task-icon">{todo.completed ? "✓" : "○"}</span><span className="task-title">{todo.title}</span><span className="task-status">{todo.completed ? "Completed" : "Open"}</span></li>)}
                        </ul>}
                </section>
                <footer>Backend API: <a href={API + "/api/health"} target="_blank" rel="noreferrer">{API}</a></footer>
            </main>
        </div>
    );
}
createRoot(document.getElementById("root")).render(<App />);

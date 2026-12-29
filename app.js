const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
const allowedOrigins = process.env.CLIENT_URL
    ? process.env.CLIENT_URL.split(",").map(origin => origin.trim().replace(/\/+$/, ""))
    : ["http://localhost:5173", "http://localhost:4173"];

app.use(cors({
    origin(origin, callback) {
        callback(null, !origin || allowedOrigins.includes(origin));
    }
}));
app.use(express.json());

const todoSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true },
    completed: { type: Boolean, default: false }
});
const Todo = mongoose.model("Todo", todoSchema);

app.get("/", (req, res) => {
    res.send("CSE343 Lab 10 backend is running!");
});

app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
});

app.get("/api/db", (req, res) => {
    const connected = mongoose.connection.readyState === 1;
    res.json({ database: "MongoDB", status: connected ? "connected" : "disconnected" });
});

function requireDatabase(req, res, next) {
    if (mongoose.connection.readyState !== 1) {
        return res.status(503).json({ error: "MongoDB is not connected" });
    }
    next();
}

app.get("/api/todos", requireDatabase, async (req, res) => {
    const todos = await Todo.find();
    res.json(todos);
});

app.post("/api/todos", requireDatabase, async (req, res) => {
    const title = req.body?.title;
    if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({ error: "Title is required" });
    }
    const todo = await Todo.create({ title });
    res.status(201).json(todo);
});

app.use((err, req, res, next) => {
    if (err.status === 400) {
        return res.status(400).json({ error: "Invalid request body" });
    }
    console.error(err.message);
    res.status(500).json({ error: "Server error" });
});

module.exports = app;

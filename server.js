const express = require("express");
const mongoose = require("mongoose");

const app = express();
const PORT = 3000;

app.use(express.urlencoded({ extended: true }));

const MONGO_URI =
    process.env.MONGO_URI ||
    "mongodb://localhost:27017/taskmanager";

const taskSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const Task = mongoose.model("Task", taskSchema);

function escapeHtml(value) {
    return value.replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

app.get("/", async (req, res) => {
    const tasks = await Task.find().sort({ createdAt: -1 });

    res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title><h1>My Productivity Dashboard</h1></title>
            <style>
                body {
                    font-family: Arial;
                    background: #f1f5f9;
                    padding: 40px;
                }

                .container {
                    max-width: 600px;
                    margin: auto;
                    background: white;
                    padding: 30px;
                    border-radius: 12px;
                }

                input {
                    padding: 12px;
                    width: 65%;
                }

                button {
                    padding: 12px 20px;
                    background: #2563eb;
                    color: white;
                    border: none;
                    border-radius: 5px;
                    cursor: pointer;
                }

                li {
                    padding: 15px;
                    margin: 10px 0;
                    background: #f1f5f9;
                    border-radius: 5px;
                }

                footer {
                    margin-top: 30px;
                    color: #64748b;
                }
            </style>
        </head>

        <body>
            <div class="container">
                <h1>Task Manager</h1>
                <p>Node.js, MongoDB and Docker Compose</p>

                <form method="POST" action="/tasks">
                    <input name="title"
                           placeholder="Enter a task"
                           required>
                    <button>Add Task</button>
                </form>

                <h2>My Tasks (${tasks.length})</h2>

                <ul>
                    ${tasks.map(task => `
                        <li>${escapeHtml(task.title)}</li>
                    `).join("")}
                </ul>

                <footer>
                    Version 2.0 |
                    Karun Nagaraj | 2547229
                </footer>
            </div>
        </body>
        </html>
    `);
});

app.post("/tasks", async (req, res) => {
    const title = req.body.title?.trim();

    if (!title) {
        return res.status(400).send("Task is required");
    }

    await Task.create({ title });

    res.redirect("/");
});

app.get("/health", (req, res) => {
    if (mongoose.connection.readyState === 1) {
        return res.status(200).send("Healthy");
    }

    res.status(503).send("Database unavailable");
});

async function start() {
    await mongoose.connect(MONGO_URI);

    console.log("Connected to MongoDB");

    app.listen(PORT, "0.0.0.0", () => {
        console.log(`Server running on port ${PORT}`);
    });
}

start().catch(error => {
    console.error(error);
    process.exit(1);
});

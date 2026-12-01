const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();
const PORT = 3001;

// Middleware
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

// First API endpoint
app.get("/api/hello", (req, res) => {
  res.json({ message: "Hello from Dearie's backend! ♡" });
});

// Save a user's name
app.post("/api/users", (req, res) => {
  const { name } = req.body || {};

  if (typeof name !== "string" || !name.trim()) {
    return res.status(400).json({
      message: "Please enter your name ♡",
    });
  }

  // Replace the single prototype user
  const existingUser = db
    .prepare("SELECT id FROM users ORDER BY id DESC LIMIT 1")
    .get();

  let user;

  if (existingUser) {
    db.prepare("UPDATE users SET name = ? WHERE id = ?").run(
      name.trim(),
      existingUser.id,
    );

    user = {
      id: existingUser.id,
      name: name.trim(),
    };
  } else {
    const result = db
      .prepare("INSERT INTO users (name) VALUES (?)")
      .run(name.trim());

    user = {
      id: Number(result.lastInsertRowid),
      name: name.trim(),
    };
  }

  res.status(201).json({
    message: "Welcome to Dearie! ♡",
    user,
  });
});

// Get the saved user
app.get("/api/users", (req, res) => {
  const user = db
    .prepare("SELECT id, name FROM users ORDER BY id DESC LIMIT 1")
    .get();

  res.json(user || null);
});

// Save a mood
app.post("/api/moods", (req, res) => {
  const { mood } = req.body || {};

  const allowedMoods = ["low", "sad", "angry", "happy", "loved"];

  if (!allowedMoods.includes(mood)) {
    return res.status(400).json({
      message: "Please select a valid mood ♡",
    });
  }

  const createdAt = new Date().toISOString();

  // Save the mood to SQLite
  const result = db
    .prepare("INSERT INTO moods (mood, created_at) VALUES (?, ?)")
    .run(mood, createdAt);

  const newMood = {
    id: Number(result.lastInsertRowid),
    mood,
    createdAt,
  };

  res.status(201).json({
    message: "Mood saved successfully! ♡",
    entry: newMood,
  });
});

// Get all saved moods
app.get("/api/moods", (req, res) => {
  const moods = db
    .prepare(
      `SELECT id, mood, created_at AS createdAt
       FROM moods
       ORDER BY id DESC`,
    )
    .all();

  res.json(moods);
});

// Create a new journal entry
app.post("/api/journals", (req, res) => {
  const { title, content } = req.body || {};

  if (typeof content !== "string" || !content.trim()) {
    return res.status(400).json({
      message: "Please write something in your journal ♡",
    });
  }

  const journalTitle = typeof title === "string" ? title.trim() : "";

  const createdAt = new Date().toISOString();

  const result = db
    .prepare(
      `
    INSERT INTO journals (title, content, created_at)
    VALUES (?, ?, ?)
  `,
    )
    .run(journalTitle, content.trim(), createdAt);

  const newJournal = {
    id: Number(result.lastInsertRowid),
    title: journalTitle,
    content: content.trim(),
    createdAt,
    updatedAt: null,
  };

  res.status(201).json({
    message: "Journal entry saved successfully! ♡",
    entry: newJournal,
  });
});

// Get all saved journal entries
app.get("/api/journals", (req, res) => {
  const journals = db
    .prepare(
      `
      SELECT id, title, content,
        created_at AS createdAt,
        updated_at AS updatedAt
      FROM journals
      ORDER BY id DESC
    `,
    )
    .all();

  res.json(journals);
});

app.patch("/api/journals/:id", (req, res) => {
  const { title, content } = req.body;
  const { id } = req.params;

  const result = db
    .prepare(
      `
      UPDATE journals
      SET title = ?, content = ?, updated_at = ?
      WHERE id = ?
    `,
    )
    .run(title, content, new Date().toISOString(), id);

  if (result.changes === 0) {
    return res.status(404).json({ message: "Journal entry not found." });
  }

  const updatedJournal = db
    .prepare(
      `
      SELECT id, title, content,
        created_at AS createdAt,
        updated_at AS updatedAt
      FROM journals
      WHERE id = ?
    `,
    )
    .get(id);

  res.json(updatedJournal);
});

app.delete("/api/journals/:id", (req, res) => {
  const { id } = req.params;

  const result = db.prepare("DELETE FROM journals WHERE id = ?").run(id);

  if (result.changes === 0) {
    return res.status(404).json({ message: "Journal entry not found." });
  }

  res.json({ message: "Journal entry deleted successfully." });
});

// Create a new journal entry
app.post("/api/journals", (req, res) => {
  const { title, content } = req.body;

  const result = db
    .prepare(
      `
      INSERT INTO journals (title, content)
      VALUES (?, ?)
    `,
    )
    .run(title, content);

  const newJournal = db
    .prepare(
      `
      SELECT id, title, content,
        created_at AS createdAt,
        updated_at AS updatedAt
      FROM journals
      WHERE id = ?
    `,
    )
    .get(result.lastInsertRowid);

  res.status(201).json(newJournal);
});

// Start the server
app.listen(PORT, () => {
  console.log(`Dearie server running on http://localhost:${PORT}`);
});

const express = require('express');
const Database = require('better-sqlite3');
const app = express();
const db = new Database("users.db");
db.exec(`CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL,
  password TEXT NOT NULL
  );
`)

app.use(express.static("public"));
app.use(express.json());
const cookieParser = require("cookie-parser");
const crypto = require("crypto");

app.post('/login', (req, res) => {
  const { username, password } = req.body || {};

  const user = db
    .prepare('SELECT id, username, password FROM users WHERE username = ?')
    .get(username);

  if (!user || user.password !== password) {
    return res.status(401).json({ error: 'Invalid username or password' });
  }

  res.json({ message: 'Logged in!', id: user.id, username: user.username });
  const sessionId = crypto.randomUUID();
  sessions.set(sessionId, { userId: user.id, username: user.username });

  res.cookie("sid", sessionId, {
    httpOnly: true,                 // JavaScript on the page can't read it
    sameSite: "lax",                // helps block cross-site abuse
    maxAge: 1000 * 60 * 60 * 24     // 1 day, in milliseconds
  });
});

app.get('/users', (req, res) => {
  const users = db.prepare("SELECT id, username, password FROM users").all();
  res.json({ message: 'Use POST to create a user' });
});
app.post('/users', (req, res) => {
  const { username, password } = req.body;
  console.log('Received user:', username, password);
  const result = db.prepare("INSERT INTO users (username, password) VALUES (?, ?)").run(username, password);
  res.status(201).json({ id: result.lastInsertRowid, username, password });
});
// Silences Chrome DevTools workspace lookup
app.get('/.well-known/appspecific/com.chrome.devtools.json', (req, res) => {
  res.status(204).end();
});

app.listen(3000, () => {
  console.log('Server running at http://localhost:3000');
});

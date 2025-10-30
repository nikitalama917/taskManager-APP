const fs = require('fs');
const path = require('path');
const express = require('express');
const app = express();
const PORT = 3000;

app.use(express.json());

// allowing diff port to talk to backend
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

const STORE = path.join(__dirname, 'tasks.json');

function readStore() {
  try {
    let text = fs.readFileSync(STORE, 'utf8'); // read file as text
    let tasks = JSON.parse(text); 
    return tasks;
  } catch {
    // if anything is failing then return empty
    return [];
  }
}

function writeStore(tasks) {
  let text = JSON.stringify(tasks, null, 2);
  fs.writeFileSync(STORE, text);
}

// routing to home server whenever the app starts
app.get('/', (req, res) => {
  res.send('<h2>Task Manager API running...</h2><p>Use <a href="/tasks">/tasks</a> to view tasks.</p>');
});

// will get the tasks
app.get('/tasks', (req, res) => {
  const data = readStore();
  res.json(data);
});

// for post/ tasks
app.post('/tasks', (req, res) => {
  const title = (req.body.title || '').trim();
  if (!title) return res.status(400).json({ error: 'Title is required' });

  const tasks = readStore();
  const newTask = {
    id: randomId(),
    title,
    status: 'pending',
    createdAt: new Date().toISOString()
  };

  tasks.push(newTask);
  writeStore(tasks);
  res.status(201).json(newTask);
});

// marking task as complete 
app.patch('/tasks/:id', (req, res) => {
  const { id } = req.params;
  const tasks = readStore();
  const task = tasks.find(t => t.id === id);
  if (!task) return res.status(404).json({ error: 'Task not found' });

  task.status = 'completed';
  writeStore(tasks);
  res.json(task);
});

app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});

function randomId() {
  // generate a random uniqueID
  return Math.random().toString(36).substring(2, 10);
}
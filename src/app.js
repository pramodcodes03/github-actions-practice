const express = require('express');
const os = require('os');
const { version } = require('../package.json');

const app = express();
app.use(express.json());

// In-memory data store (resets when the app restarts - fine for practice)
let todos = [{ id: 1, title: 'Learn Docker', done: false }];
let nextId = 2;

// Home page
app.get('/', (req, res) => {
  res.send(`
    <h1>DevOps Node App 🚀</h1>
    <p>Version: ${version}</p>
    <p>Served by: ${os.hostname()}</p>
    <p>Try <a href="/health">/health</a>, <a href="/api/info">/api/info</a>, <a href="/api/todos">/api/todos</a></p>
  `);
});

// Health check - used by Docker HEALTHCHECK, load balancers and Kubernetes probes
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', uptime: process.uptime() });
});

// Info about the running instance - handy to see WHICH container answered
app.get('/api/info', (req, res) => {
  res.json({
    app: 'devops-node-app',
    version,
    hostname: os.hostname(),
    environment: process.env.NODE_ENV || 'development',
    node: process.version,
  });
});

// Simple CRUD API
app.get('/api/todos', (req, res) => res.json(todos));

app.post('/api/todos', (req, res) => {
  const { title } = req.body || {};
  if (!title) return res.status(400).json({ error: 'title is required' });
  const todo = { id: nextId++, title, done: false };
  todos.push(todo);
  res.status(201).json(todo);
});

app.delete('/api/todos/:id', (req, res) => {
  const id = Number(req.params.id);
  const before = todos.length;
  todos = todos.filter((t) => t.id !== id);
  if (todos.length === before) return res.status(404).json({ error: 'not found' });
  res.status(204).end();
});

module.exports = app;

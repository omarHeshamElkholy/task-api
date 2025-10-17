const express = require('express');
const app = express();
const PORT = 3000;

// Middleware to parse JSON
app.use(express.json());

// In-memory database (simple array)
let tasks = [
  { id: 1, title: 'Learn Node.js', completed: false, createdAt: new Date().toISOString() },
  { id: 2, title: 'Build REST API', completed: false, createdAt: new Date().toISOString() },
  { id: 3, title: 'Test with Postman', completed: true, createdAt: new Date().toISOString() }
];

let nextId = 4;

// Root endpoint
app.get('/', (req, res) => {
  res.json({ 
    message: 'Welcome to Task API',
    version: '1.0.0',
    endpoints: {
      'GET /tasks': 'Get all tasks',
      'GET /tasks/:id': 'Get task by ID',
      'POST /tasks': 'Create new task',
      'PUT /tasks/:id': 'Update entire task',
      'PATCH /tasks/:id': 'Update task fields',
      'DELETE /tasks/:id': 'Delete task'
    }
  });
});

// GET all tasks (with optional filter)
app.get('/tasks', (req, res) => {
  const { completed } = req.query;
  
  if (completed !== undefined) {
    const isCompleted = completed === 'true';
    const filtered = tasks.filter(task => task.completed === isCompleted);
    return res.json(filtered);
  }
  
  res.json(tasks);
});

// GET single task by ID
app.get('/tasks/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const task = tasks.find(t => t.id === id);
  
  if (!task) {
    return res.status(404).json({ error: 'Task not found!' });
  }
  
  res.json(task);
});

// POST create new task
app.post('/tasks', (req, res) => {
  const { title, completed } = req.body;
  
  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }
  
  const newTask = {
    id: nextId++,
    title,
    completed: completed || false,
    createdAt: new Date().toISOString()
  };
  
  tasks.push(newTask);
  res.status(201).json(newTask);
});

// PUT update entire task
app.put('/tasks/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const { title, completed } = req.body;
  
  const index = tasks.findIndex(t => t.id === id);
  
  if (index === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }
  
  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }
  
  tasks[index] = {
    id,
    title,
    completed: completed || false,
    createdAt: tasks[index].createdAt,
    updatedAt: new Date().toISOString()
  };
  
  res.json(tasks[index]);
});

// PATCH partial update
app.patch('/tasks/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const updates = req.body;
  
  const index = tasks.findIndex(t => t.id === id);
  
  if (index === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }
  
  tasks[index] = {
    ...tasks[index],
    ...updates,
    id, // Ensure ID cannot be changed
    updatedAt: new Date().toISOString()
  };
  
  res.json(tasks[index]);
});

// DELETE task
app.delete('/tasks/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = tasks.findIndex(t => t.id === id);
  
  if (index === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }
  
  const deleted = tasks.splice(index, 1);
  res.json({ message: 'Task deleted successfully', task: deleted[0] });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📝 API Documentation available at http://localhost:${PORT}/`);
});
import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { initDB, db } from './database.js';
import { setWSS, broadcast } from './ws.js';
import taskRoutes from './routes/tasks.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Resolve project root (works in both dev and Docker)
// Dev: __dirname = .../ad-agents/backend/src -> root = .../ad-agents
// Docker: __dirname = /app/src -> root = /app
const isDocker = __dirname.startsWith('/app') || process.env.DOCKER === 'true';
const projectRoot = isDocker ? __dirname.replace(/\/src$/, '') : join(__dirname, '../..');

const app = express();
const server = createServer(app);

// Ensure required directories exist
const dataDir = join(projectRoot, 'data');
const exportsDir = join(projectRoot, 'exports');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
if (!fs.existsSync(exportsDir)) fs.mkdirSync(exportsDir, { recursive: true });

// Security & performance middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  next();
});

// Static files (frontend build)
const frontendDist = join(projectRoot, 'frontend/dist');
if (fs.existsSync(join(frontendDist, 'index.html'))) {
  app.use(express.static(frontendDist));
}

// Init DB (creates tables if not exist)
initDB();

// Health check endpoint (for Docker/Coolify)
app.get('/health', (req, res) => {
  try {
    db.prepare('SELECT 1').get();
    res.json({ status: 'healthy', timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ status: 'unhealthy', error: err.message });
  }
});

// Routes
app.use('/api/tasks', taskRoutes);

// Stats endpoint
app.get('/api/stats', (req, res) => {
  try {
    const totalAds = db.prepare('SELECT COUNT(*) as count FROM ads').get();
    const totalTasks = db.prepare('SELECT COUNT(*) as count FROM tasks').get();
    const activeAgents = db.prepare("SELECT COUNT(*) as count FROM agents WHERE status = 'active'").get();
    const completedTasks = db.prepare("SELECT COUNT(*) as count FROM tasks WHERE status = 'completed'").get();
    const pendingTasks = db.prepare("SELECT COUNT(*) as count FROM tasks WHERE status = 'pending'").get();
    const adsByPlatform = db.prepare('SELECT platform, COUNT(*) as count FROM ads GROUP BY platform').all();
    const recentAds = db.prepare('SELECT * FROM ads ORDER BY created_at DESC LIMIT 10').all();
    const recentTasks = db.prepare('SELECT t.*, a.name as agent_name FROM tasks t LEFT JOIN agents a ON t.agent_id = a.id ORDER BY t.created_at DESC LIMIT 10').all();

    res.json({
      totalAds: totalAds.count,
      totalTasks: totalTasks.count,
      activeAgents: activeAgents.count,
      completedTasks: completedTasks.count,
      pendingTasks: pendingTasks.count,
      adsByPlatform,
      recentAds,
      recentTasks,
    });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao buscar estatisticas', details: err.message });
  }
});

// Get all agents
app.get('/api/agents', (req, res) => {
  try {
    const agents = db.prepare('SELECT * FROM agents ORDER BY id').all();
    res.json(agents);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao buscar agentes', details: err.message });
  }
});

// Get all ads
app.get('/api/ads', (req, res) => {
  try {
    const { limit, platform } = req.query;
    let query = 'SELECT * FROM ads';
    const params = [];

    if (platform) {
      query += ' WHERE platform = ?';
      params.push(platform);
    }

    query += ' ORDER BY created_at DESC';
    if (limit) query += ' LIMIT ?';
    if (limit) params.push(parseInt(limit));

    const ads = db.prepare(query).all(...params);
    res.json(ads);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao buscar anuncios', details: err.message });
  }
});

// Get all tasks
app.get('/api/tasks', (req, res) => {
  try {
    const tasks = db.prepare(`
      SELECT t.*, a.name as agent_name 
      FROM tasks t 
      LEFT JOIN agents a ON t.agent_id = a.id 
      ORDER BY t.created_at DESC
    `).all();
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao buscar tarefas', details: err.message });
  }
});

// Get competitors
app.get('/api/competitors', (req, res) => {
  try {
    const competitors = db.prepare('SELECT * FROM competitors ORDER BY created_at DESC').all();
    res.json(competitors);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao buscar concorrentes', details: err.message });
  }
});

// Import taskExecutor AFTER routes are defined (prevents circular dependency)
import taskExecutor from './routes/taskExecutor.js';

// Scheduler - check for scheduled tasks every 30 seconds
let schedulerInterval = null;

function startScheduler() {
  schedulerInterval = setInterval(() => {
    try {
      const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
      const due = db.prepare("SELECT * FROM scheduled_tasks WHERE status = 'scheduled' AND scheduled_time <= ?").all(now);

      for (const task of due) {
        console.log(`[Scheduler] Executing: ${task.agent_type} scheduled for ${task.scheduled_time}`);

        db.prepare("UPDATE scheduled_tasks SET status = 'running' WHERE id = ?").run(task.id);

        const input = JSON.parse(task.input);
        const agent = db.prepare('SELECT id FROM agents WHERE type = ?').get(task.agent_type);

        const newTask = db.prepare(`
          INSERT INTO tasks (agent_id, agent_type, input, status)
          VALUES (?, ?, ?, 'running')
        `).run(agent?.id || null, task.agent_type, task.input);

        broadcast({ type: 'task_started', taskId: newTask.lastInsertRowid, agentType: task.agent_type, scheduled: true });

        taskExecutor[task.agent_type].execute(input, newTask.lastInsertRowid)
          .then(result => {
            db.prepare('UPDATE tasks SET status = ?, completed_at = datetime(\'now\') WHERE id = ?')
              .run(result?.error ? 'failed' : 'completed', newTask.lastInsertRowid);
            db.prepare("UPDATE scheduled_tasks SET status = 'completed', executed_at = datetime('now') WHERE id = ?").run(task.id);
            broadcast({ type: 'task_completed', taskId: newTask.lastInsertRowid, agentType: task.agent_type, result });
          })
          .catch(err => {
            db.prepare("UPDATE tasks SET status = 'failed', completed_at = datetime('now') WHERE id = ?").run(newTask.lastInsertRowid);
            db.prepare("UPDATE scheduled_tasks SET status = 'failed' WHERE id = ?").run(task.id);
            broadcast({ type: 'task_error', taskId: newTask.lastInsertRowid, agentType: task.agent_type, error: err.message });
            console.error(`[Scheduler] Error executing ${task.agent_type}:`, err.message);
          });

        // Handle recurrence
        if (task.recurrence && task.recurrence !== 'none') {
          const next = getNextSchedule(task.scheduled_time, task.recurrence);
          db.prepare(`
            INSERT INTO scheduled_tasks (agent_type, input, schedule_type, scheduled_time, recurrence, status)
            VALUES (?, ?, 'recurring', ?, ?, 'scheduled')
          `).run(task.agent_type, task.input, next, task.recurrence);
        }
      }
    } catch (err) {
      console.error('[Scheduler] Error:', err.message);
    }
  }, 30000);
}

function getNextSchedule(current, recurrence) {
  const d = new Date(current);
  switch (recurrence) {
    case 'daily': d.setDate(d.getDate() + 1); break;
    case 'weekly': d.setDate(d.getDate() + 7); break;
    case 'monthly': d.setMonth(d.getMonth() + 1); break;
    default: return current;
  }
  return d.toISOString().replace('T', ' ').substring(0, 19);
}

// WebSocket
const wss = new WebSocketServer({ server, path: '/ws' });
setWSS(wss);

// Graceful shutdown
function gracefulShutdown() {
  console.log('Shutting down gracefully...');
  if (schedulerInterval) clearInterval(schedulerInterval);
  wss.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

// Serve frontend for all non-API routes
app.get('*', (req, res) => {
  const indexPath = join(projectRoot, 'frontend/dist/index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(200).json({ message: 'Tools Orbitan API running. Frontend not built yet.' });
  }
});

export { broadcast };

// Start server
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  startScheduler();
}).on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Run: lsof -ti:${PORT} | xargs kill -9`);
    process.exit(1);
  }
  console.error('Server error:', err.message);
  process.exit(1);
});

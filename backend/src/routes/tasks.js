import { Router } from 'express';
import db from '../database.js';
import { broadcast } from '../ws.js';
import agents from './taskExecutor.js';
import { exportToXML, exportToCSV, exportToJSON, sendEmail } from '../export.js';

const router = Router();

async function executeAgent(agentType, input, taskId, batchId) {
  try {
    const result = await agents[agentType].execute(input, taskId);

    db.prepare('UPDATE tasks SET status = ?, completed_at = datetime(\'now\') WHERE id = ?')
      .run(result.error ? 'failed' : 'completed', taskId);

    if (batchId) {
      db.prepare('UPDATE bulk_batches SET completed_tasks = completed_tasks + 1 WHERE id = ?').run(batchId);
      const batch = db.prepare('SELECT * FROM bulk_batches WHERE id = ?').get(batchId);
      if (batch && batch.completed_tasks >= batch.total_tasks) {
        db.prepare("UPDATE bulk_batches SET status = 'completed', completed_at = datetime('now') WHERE id = ?").run(batchId);
        broadcast({ type: 'batch_completed', batchId, taskId });
      }
    }

    broadcast({
      type: 'task_completed',
      taskId,
      agentType,
      result,
      batchId,
      timestamp: new Date().toISOString(),
    });

    return result;
  } catch (err) {
    db.prepare("UPDATE tasks SET status = 'failed', completed_at = datetime('now') WHERE id = ?").run(taskId);

    if (batchId) {
      db.prepare('UPDATE bulk_batches SET completed_tasks = completed_tasks + 1 WHERE id = ?').run(batchId);
    }

    broadcast({
      type: 'task_error',
      taskId,
      agentType,
      error: err.message,
      batchId,
      timestamp: new Date().toISOString(),
    });

    throw err;
  }
}

// Single task
router.post('/', async (req, res) => {
  const { agentType, input } = req.body;
  if (!agentType || !agents[agentType]) {
    return res.status(400).json({ error: `Agente "${agentType}" nao encontrado` });
  }

  const agent = db.prepare('SELECT id FROM agents WHERE type = ?').get(agentType);

  const task = db.prepare(`
    INSERT INTO tasks (agent_id, agent_type, input, status)
    VALUES (?, ?, ?, 'running')
  `).run(agent?.id || null, agentType, JSON.stringify(input));

  const taskId = task.lastInsertRowid;

  broadcast({ type: 'task_started', taskId, agentType, timestamp: new Date().toISOString() });

  executeAgent(agentType, input, taskId, null);

  res.json({ taskId, agentType, status: 'running', message: 'Tarefa iniciada' });
});

// Bulk executor
router.post('/bulk', async (req, res) => {
  const { batchName, items, agents: agentList, scheduleTime } = req.body;
  if (!items || !items.length || !agentList || !agentList.length) {
    return res.status(400).json({ error: 'Itens e agentes sao obrigatorios' });
  }

  const totalTasks = items.length * agentList.length;

  const batch = db.prepare(`
    INSERT INTO bulk_batches (name, total_tasks) VALUES (?, ?)
  `).run(batchName || `Lote ${new Date().toLocaleString()}`, totalTasks);
  const batchId = batch.lastInsertRowid;

  const taskIds = [];

  for (const item of items) {
    for (const agentType of agentList) {
      if (!agents[agentType]) continue;

      const agent = db.prepare('SELECT id FROM agents WHERE type = ?').get(agentType);

      const status = scheduleTime ? 'scheduled' : 'running';
      const task = db.prepare(`
        INSERT INTO tasks (agent_id, agent_type, input, status)
        VALUES (?, ?, ?, ?)
      `).run(agent?.id || null, agentType, JSON.stringify(item), status);

      const taskId = task.lastInsertRowid;
      taskIds.push(taskId);

      if (!scheduleTime) {
        broadcast({ type: 'task_started', taskId, agentType, batchId, timestamp: new Date().toISOString() });
        executeAgent(agentType, item, taskId, batchId);
      } else {
        db.prepare(`
          INSERT INTO scheduled_tasks (agent_type, input, schedule_type, scheduled_time, recurrence, status)
          VALUES (?, ?, 'once', ?, ?, 'scheduled')
        `).run(agentType, JSON.stringify(item), scheduleTime, 'none');

        broadcast({ type: 'task_scheduled', taskId, agentType, batchId, scheduledTime, timestamp: new Date().toISOString() });
      }

      if (!scheduleTime) {
        await new Promise(r => setTimeout(r, 150));
      }
    }
  }

  res.json({
    batchId,
    batchName,
    totalTasks,
    taskIds,
    scheduled: !!scheduleTime,
    message: scheduleTime ? `${totalTasks} tarefas agendadas` : `${totalTasks} tarefas iniciadas`,
  });
});

// Schedule a task
router.post('/schedule', (req, res) => {
  const { agentType, input, scheduleTime, recurrence } = req.body;
  if (!agentType || !agents[agentType] || !scheduleTime) {
    return res.status(400).json({ error: 'Agente, input e horario sao obrigatorios' });
  }

  const agent = db.prepare('SELECT id FROM agents WHERE type = ?').get(agentType);

  const scheduled = db.prepare(`
    INSERT INTO scheduled_tasks (agent_type, input, schedule_type, scheduled_time, recurrence, status)
    VALUES (?, ?, ?, ?, ?, 'scheduled')
  `).run(agentType, JSON.stringify(input), 'once', scheduleTime, recurrence || 'none');

  broadcast({ type: 'task_scheduled', scheduledId: scheduled.lastInsertRowid, agentType, scheduleTime });

  res.json({ scheduledId: scheduled.lastInsertRowid, agentType, scheduleTime, message: 'Tarefa agendada' });
});

// Get scheduled tasks
router.get('/scheduled', (req, res) => {
  const scheduled = db.prepare('SELECT * FROM scheduled_tasks ORDER BY scheduled_time').all();
  res.json(scheduled);
});

// Get batch status
router.get('/batches', (req, res) => {
  const batches = db.prepare('SELECT * FROM bulk_batches ORDER BY created_at DESC').all();
  res.json(batches);
});

// Export routes
router.get('/export/:format', (req, res) => {
  const { format } = req.params;
  const { type, dateFrom, dateTo } = req.query;

  const where = [];
  const params = [];
  if (dateFrom) { where.push('created_at >= ?'); params.push(dateFrom); }
  if (dateTo) { where.push('created_at <= ?'); params.push(dateTo); }
  if (type && type !== 'all') { where.push('platform = ?'); params.push(type); }

  const whereStr = where.length ? 'WHERE ' + where.join(' AND ') : '';
  const ads = db.prepare(`SELECT * FROM ads ${whereStr} ORDER BY created_at DESC`).all(...params);

  if (!ads.length) {
    return res.status(404).json({ error: 'Nenhum dado para exportar' });
  }

  switch (format.toLowerCase()) {
    case 'xml':
      res.setHeader('Content-Type', 'application/xml');
      res.setHeader('Content-Disposition', 'attachment; filename=ads_export.xml');
      res.send(exportToXML(ads));
      break;
    case 'csv':
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=ads_export.csv');
      res.send(exportToCSV(ads));
      break;
    case 'json':
    default:
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', 'attachment; filename=ads_export.json');
      res.send(exportToJSON(ads));
      break;
  }
});

// Send email with export
router.post('/email', async (req, res) => {
  const { email, format, subject } = req.body;
  if (!email) return res.status(400).json({ error: 'Email e obrigatorio' });

  const ads = db.prepare('SELECT * FROM ads ORDER BY created_at DESC LIMIT 50').all();
  if (!ads.length) return res.status(404).json({ error: 'Nenhum anuncio para enviar' });

  try {
    const content = format === 'xml' ? exportToXML(ads) : format === 'csv' ? exportToCSV(ads) : JSON.stringify(ads, null, 2);
    const result = await sendEmail(email, subject || 'Export Ad Agents Pro', content, format);
    res.json({ success: true, message: result.message, filePath: result.filePath });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', (req, res) => {
  const task = db.prepare(`
    SELECT t.*, a.name as agent_name 
    FROM tasks t 
    LEFT JOIN agents a ON t.agent_id = a.id 
    WHERE t.id = ?
  `).get(req.params.id);

  if (!task) return res.status(404).json({ error: 'Tarefa nao encontrada' });
  res.json(task);
});

export default router;

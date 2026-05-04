import { useState, useEffect } from 'react';
import { api } from '../services/api';

const AGENT_ICONS = {
  tiktok: '🎵', mercadolivre: '🛒', shopee: '🛍️', trends: '📊',
  competitors: '🔍', roi: '💰', abtest: '🧪', adscorer: '⭐',
  email: '📧', whatsapp: '💬', metaads: '📘', landingpage: '🌐', seasonal: '📅', orchestrator: '🎯',
};

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => { loadTasks(); }, []);

  async function loadTasks() {
    try {
      const data = await api.getTasks();
      setTasks(data);
    } catch (e) { console.error(e); }
    setLoading(false);
  }

  const filtered = filter ? tasks.filter(t => t.status === filter) : tasks;

  const counts = tasks.reduce((acc, t) => { acc[t.status] = (acc[t.status] || 0) + 1; return acc; }, {});
  const totalCounts = { all: tasks.length, completed: counts.completed || 0, running: counts.running || 0, failed: counts.failed || 0, pending: counts.pending || 0 };

  if (loading) return <div style={{ padding: '40px', display: 'flex', justifyContent: 'center' }}><div className="spinner" /></div>;

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>Tarefas</h1>
        <p className="subtitle">Historico de todas as tarefas executadas</p>
      </div>

      <div className="page-body">
        {/* Stats */}
        <div className="stats-grid" style={{ marginBottom: 24 }}>
          <div className="stat-card">
            <div className="stat-label">Total</div>
            <div className="stat-value" style={{ fontSize: 28 }}>{totalCounts.all}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Concluidas</div>
            <div className="stat-value" style={{ fontSize: 28, background: 'linear-gradient(135deg, var(--success), #22c55e)', WebkitBackgroundClip: 'text' }}>{totalCounts.completed}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Executando</div>
            <div className="stat-value" style={{ fontSize: 28, background: 'linear-gradient(135deg, var(--accent), var(--primary-lighter))', WebkitBackgroundClip: 'text' }}>{totalCounts.running}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Falhas</div>
            <div className="stat-value" style={{ fontSize: 28, background: 'linear-gradient(135deg, var(--error), #ef4444)', WebkitBackgroundClip: 'text' }}>{totalCounts.failed}</div>
          </div>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
          {[
            { key: 'all', label: 'Todas', icon: '⚡' },
            { key: 'completed', label: 'Concluidas', icon: '✅' },
            { key: 'running', label: 'Executando', icon: '⏳' },
            { key: 'failed', label: 'Falhas', icon: '❌' },
            { key: 'pending', label: 'Pendentes', icon: '⏸️' },
          ].map(btn => (
            <button
              key={btn.key}
              className={`btn ${filter === btn.key || (btn.key === 'all' && !filter) ? 'btn-primary' : 'btn-outline'}`}
              style={{ padding: '8px 16px', fontSize: 13 }}
              onClick={() => setFilter(btn.key === 'all' ? '' : btn.key)}
            >
              {btn.icon} {btn.label} ({totalCounts[btn.key]})
            </button>
          ))}
          <button className="btn btn-outline" style={{ padding: '8px 16px', fontSize: 13, marginLeft: 'auto' }} onClick={loadTasks}>
            🔄 Atualizar
          </button>
        </div>

        {/* Tasks List */}
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="icon">⚡</div>
            <h3>Nenhuma tarefa encontrada</h3>
            <p>As tarefas apareceram aqui quando voce executar um agente</p>
          </div>
        ) : (
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Agente</th>
                    <th>Input</th>
                    <th>Status</th>
                    <th>Criado em</th>
                    <th>Duracao</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(task => {
                    const duration = task.created_at && task.completed_at
                      ? Math.round((new Date(task.completed_at) - new Date(task.created_at)) / 1000) + 's'
                      : task.status === 'running' ? '...' : '-';
                    return (
                      <tr key={task.id}>
                        <td style={{ fontFamily: 'monospace', fontSize: 13, color: 'var(--text-muted)' }}>#{task.id}</td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ fontSize: 16 }}>{AGENT_ICONS[task.agent_type] || '⚡'}</span>
                            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{task.agent_name || task.agent_type}</span>
                          </div>
                        </td>
                        <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 13, color: 'var(--text-secondary)' }}>
                          {(() => {
                            try {
                              const input = JSON.parse(task.input);
                              return input.produto || '-';
                            } catch { return '-'; }
                          })()}
                        </td>
                        <td>
                          <span className={`badge badge-${task.status}`}>{task.status}</span>
                        </td>
                        <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                          {new Date(task.created_at).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td style={{ fontSize: 13, color: 'var(--text-muted)', fontFamily: 'monospace' }}>{duration}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

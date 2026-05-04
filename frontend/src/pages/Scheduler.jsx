import { useState, useEffect } from 'react';

const AGENTS = [
  { id: 'orchestrator', name: 'Orquestrador', icon: '🎯' },
  { id: 'tiktok', name: 'TikTok', icon: '🎵' },
  { id: 'mercadolivre', name: 'Mercado Livre', icon: '🛒' },
  { id: 'shopee', name: 'Shopee', icon: '🛍️' },
  { id: 'metaads', name: 'Meta Ads', icon: '📘' },
  { id: 'email', name: 'Email', icon: '📧' },
  { id: 'whatsapp', name: 'WhatsApp', icon: '💬' },
  { id: 'trends', name: 'Tendencias', icon: '📊' },
  { id: 'roi', name: 'ROI', icon: '💰' },
  { id: 'abtest', name: 'Teste A/B', icon: '🧪' },
  { id: 'landingpage', name: 'Landing Page', icon: '🌐' },
  { id: 'seasonal', name: 'Sazonal', icon: '📅' },
  { id: 'competitors', name: 'Concorrentes', icon: '🔍' },
  { id: 'adscorer', name: 'Ad Scorer', icon: '⭐' },
];

export default function Scheduler() {
  const [scheduled, setScheduled] = useState([]);
  const [agentType, setAgentType] = useState('tiktok');
  const [scheduleTime, setScheduleTime] = useState('');
  const [recurrence, setRecurrence] = useState('none');
  const [input, setInput] = useState({});
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { loadScheduled(); }, []);

  async function loadScheduled() {
    try {
      const data = await fetch('/api/tasks/scheduled').then(r => r.json());
      setScheduled(data);
    } catch (e) {}
  }

  async function handleSchedule(e) {
    e.preventDefault();
    if (!scheduleTime || !input.produto) return;
    setLoading(true);
    setMessage('');

    try {
      const res = await fetch('/api/tasks/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentType, input, scheduleTime, recurrence }),
      });
      const data = await res.json();
      setMessage(`Tarefa agendada! ID: ${data.scheduledId || 'N/A'}`);
      setInput({});
      setScheduleTime('');
      setRecurrence('none');
      loadScheduled();
    } catch (err) {
      setMessage('Erro ao agendar');
    }
    setLoading(false);
  }

  function getRecurrenceLabel(rec) {
    const labels = { none: '', daily: 'Diario', weekly: 'Semanal', monthly: 'Mensal' };
    return labels[rec] || rec;
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>Agendador de Tarefas</h1>
        <p className="subtitle">Agende anuncios para serem gerados automaticamente</p>
      </div>

      <div className="page-body">
        <div className="grid-2">
          {/* Form */}
          <div className="card">
            <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 18 }}>Agendar Nova Tarefa</h2>
            <form onSubmit={handleSchedule}>
              <div className="form-group">
                <label>Agente</label>
                <select value={agentType} onChange={e => { setAgentType(e.target.value); setInput({}); }}>
                  {AGENTS.map(a => <option key={a.id} value={a.id}>{a.icon} {a.name}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label>Produto</label>
                <input type="text" value={input.produto || ''} onChange={e => setInput({...input, produto: e.target.value})} placeholder="Nome do produto" required />
              </div>

              <div className="form-row">
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Preco (R$)</label>
                  <input type="number" value={input.preco || ''} onChange={e => setInput({...input, preco: parseFloat(e.target.value)})} placeholder="99.90" />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Custo (R$)</label>
                  <input type="number" value={input.custo || ''} onChange={e => setInput({...input, custo: parseFloat(e.target.value)})} placeholder="40.00" />
                </div>
              </div>

              <div className="form-group">
                <label>Publico Alvo</label>
                <input type="text" value={input.publico || ''} onChange={e => setInput({...input, publico: e.target.value})} placeholder="Ex: Jovens 18-25 anos" />
              </div>

              <div className="form-row">
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Data e Hora</label>
                  <input type="datetime-local" value={scheduleTime} onChange={e => setScheduleTime(e.target.value)} required />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Recorrencia</label>
                  <select value={recurrence} onChange={e => setRecurrence(e.target.value)}>
                    <option value="none">Sem recorrencia</option>
                    <option value="daily">Diario</option>
                    <option value="weekly">Semanal</option>
                    <option value="monthly">Mensal</option>
                  </select>
                </div>
              </div>

              <div className="form-footer">
                <button type="submit" className="btn btn-primary" disabled={loading || !scheduleTime || !input.produto}>
                  {loading ? 'Agendando...' : 'Agendar Tarefa'}
                </button>
              </div>
            </form>

            {message && (
              <p style={{ marginTop: 12, fontSize: 14, color: message.includes('Erro') ? 'var(--error)' : 'var(--success)' }}>
                {message}
              </p>
            )}
          </div>

          {/* Scheduled Tasks */}
          <div className="card">
            <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 18 }}>Tarefas Agendadas</h2>
            {scheduled.length === 0 ? (
              <div className="empty-state" style={{ padding: '20px 0' }}>
                <div className="icon">📅</div>
                <h3>Nenhuma tarefa agendada</h3>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {scheduled.map((task, i) => {
                  const agent = AGENTS.find(a => a.id === task.agent_type);
                  return (
                    <div key={task.id} style={{
                      padding: '14px 0',
                      borderBottom: i < scheduled.length - 1 ? '1px solid var(--border)' : 'none',
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontSize: 16 }}>{agent?.icon || '⚡'}</span>
                          <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 14 }}>{agent?.name || task.agent_type}</span>
                        </div>
                        <span className={`badge badge-${task.status === 'completed' ? 'completed' : task.status === 'failed' ? 'failed' : task.status === 'running' ? 'running' : 'pending'}`}>
                          {task.status}
                        </span>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginLeft: 24 }}>
                        {new Date(task.scheduled_time).toLocaleString('pt-BR')}
                      </div>
                      {task.recurrence && task.recurrence !== 'none' && (
                        <div style={{ fontSize: 12, color: 'var(--accent)', marginLeft: 24 }}>
                          {getRecurrenceLabel(task.recurrence)}
                        </div>
                      )}
                      {task.input && (() => {
                        try {
                          const inputObj = JSON.parse(task.input);
                          return inputObj.produto ? <div style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 24 }}>{inputObj.produto}</div> : null;
                        } catch { return null; }
                      })()}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

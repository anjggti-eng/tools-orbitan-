import { useState, useEffect } from 'react';
import { api, ws } from '../services/api';

const ALL_AGENTS = [
  { id: 'orchestrator', name: 'Orquestrador', icon: '🎯' },
  { id: 'tiktok', name: 'TikTok', icon: '🎵' },
  { id: 'mercadolivre', name: 'Mercado Livre', icon: '🛒' },
  { id: 'shopee', name: 'Shopee', icon: '🛍️' },
  { id: 'metaads', name: 'Meta Ads', icon: '📘' },
  { id: 'email', name: 'Email', icon: '📧' },
  { id: 'whatsapp', name: 'WhatsApp', icon: '💬' },
  { id: 'landingpage', name: 'Landing Page', icon: '🌐' },
  { id: 'trends', name: 'Tendencias', icon: '📊' },
  { id: 'roi', name: 'ROI', icon: '💰' },
  { id: 'abtest', name: 'Teste A/B', icon: '🧪' },
  { id: 'adscorer', name: 'Ad Scorer', icon: '⭐' },
  { id: 'seasonal', name: 'Sazonal', icon: '📅' },
];

export default function BulkExecutor() {
  const [products, setProducts] = useState('');
  const [selectedAgents, setSelectedAgents] = useState([]);
  const [batchName, setBatchName] = useState('');
  const [scheduleTime, setScheduleTime] = useState('');
  const [running, setRunning] = useState(false);
  const [batches, setBatches] = useState([]);

  useEffect(() => {
    loadBatches();
    ws.onMessage(msg => {
      if (msg.type === 'task_completed' || msg.type === 'batch_completed') {
        loadBatches();
      }
    });
  }, []);

  async function loadBatches() {
    try {
      const data = await fetch('/api/tasks/batches').then(r => r.json());
      setBatches(data);
    } catch (e) {}
  }

  function toggleAgent(id) {
    setSelectedAgents(prev => prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]);
  }

  function toggleAll() {
    setSelectedAgents(prev => prev.length === ALL_AGENTS.length ? [] : ALL_AGENTS.map(a => a.id));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!products.trim() || selectedAgents.length === 0) return;

    const items = products.split('\n').filter(p => p.trim()).map(p => {
      const parts = p.split('|').map(s => s.trim());
      return {
        produto: parts[0],
        preco: parts[1] ? parseFloat(parts[1]) : undefined,
        custo: parts[2] ? parseFloat(parts[2]) : undefined,
        publico: parts[3] || undefined,
        categoria: parts[4] || undefined,
      };
    });

    if (items.length === 0) return;

    setRunning(true);
    try {
      const payload = {
        batchName: batchName || `Lote ${new Date().toLocaleString()}`,
        items,
        agents: selectedAgents,
      };
      if (scheduleTime) payload.scheduleTime = scheduleTime;

      await fetch('/api/tasks/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      loadBatches();
    } catch (err) {
      console.error(err);
    }
    setRunning(false);
  }

  const productList = products.split('\n').filter(p => p.trim());
  const totalTasks = productList.length * selectedAgents.length;

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>Executor em Massa</h1>
        <p className="subtitle">Gere anuncios para multiplos produtos com multiplos agentes</p>
      </div>

      <div className="page-body">
        {/* Summary */}
        {productList.length > 0 && selectedAgents.length > 0 && (
          <div className="stats-grid" style={{ marginBottom: 24 }}>
            <div className="stat-card">
              <div className="stat-label">Produtos</div>
              <div className="stat-value" style={{ fontSize: 28 }}>{productList.length}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Agentes</div>
              <div className="stat-value" style={{ fontSize: 28 }}>{selectedAgents.length}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Total de Tarefas</div>
              <div className="stat-value" style={{ fontSize: 28 }}>{totalTasks}</div>
            </div>
          </div>
        )}

        <div className="grid-2">
          {/* Products */}
          <div className="card">
            <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Lista de Produtos</h2>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 14, lineHeight: 1.6 }}>
              Um produto por linha. Formato: <code style={{ background: 'var(--bg-input)', padding: '2px 6px', borderRadius: 4 }}>Produto | Preco | Custo | Publico | Categoria</code>
            </p>
            <textarea
              value={products}
              onChange={e => setProducts(e.target.value)}
              placeholder={`Fone Bluetooth TWS Pro | 89.90 | 35 | Jovens 18-25 | Eletronicos\nSmartwatch Fitness | 199.90 | 80 | Adultos 25-40 | Eletronicos\nCamiseta Dry Fit | 49.90 | 15 | Esportistas | Moda`}
              style={{ minHeight: 160, fontFamily: 'monospace', fontSize: 13 }}
            />
          </div>

          {/* Agents */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h2 style={{ fontSize: 15, fontWeight: 700 }}>Selecionar Agentes</h2>
              <button className="btn btn-outline" style={{ padding: '6px 12px', fontSize: 12 }} onClick={toggleAll}>
                {selectedAgents.length === ALL_AGENTS.length ? 'Desmarcar Todos' : 'Selecionar Todos'}
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {ALL_AGENTS.map(agent => (
                <label
                  key={agent.id}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    padding: '8px 12px', borderRadius: 8, cursor: 'pointer', fontSize: 13,
                    background: selectedAgents.includes(agent.id) ? 'var(--accent-glow)' : 'var(--bg-input)',
                    border: `1px solid ${selectedAgents.includes(agent.id) ? 'var(--accent)' : 'var(--border)'}`,
                    transition: 'var(--transition)',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={selectedAgents.includes(agent.id)}
                    onChange={() => toggleAgent(agent.id)}
                    style={{ accentColor: 'var(--accent)', width: 14, height: 14 }}
                  />
                  <span style={{ fontSize: 14 }}>{agent.icon}</span>
                  <span style={{ fontWeight: selectedAgents.includes(agent.id) ? 600 : 400, color: 'var(--text-primary)' }}>{agent.name}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Execute */}
        <div className="card" style={{ marginTop: 8 }}>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Nome do Lote (opcional)</label>
                <input type="text" value={batchName} onChange={e => setBatchName(e.target.value)} placeholder="Ex: Produtos Janeiro" />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Agendar para (opcional)</label>
                <input type="datetime-local" value={scheduleTime} onChange={e => setScheduleTime(e.target.value)} />
              </div>
            </div>
            <div className="form-footer">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={running || productList.length === 0 || selectedAgents.length === 0}
              >
                {running ? 'Executando...' : scheduleTime ? `Agendar ${totalTasks} Tarefas` : `Executar ${totalTasks} Tarefas`}
              </button>
            </div>
          </form>
        </div>

        {/* Batches */}
        {batches.length > 0 && (
          <div className="card" style={{ marginTop: 8 }}>
            <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Lotes Recentes</h2>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Lote</th>
                    <th>Total</th>
                    <th>Concluidas</th>
                    <th>Progresso</th>
                    <th>Status</th>
                    <th>Criado</th>
                  </tr>
                </thead>
                <tbody>
                  {batches.slice(0, 10).map(batch => {
                    const pct = batch.total_tasks > 0 ? (batch.completed_tasks / batch.total_tasks) * 100 : 0;
                    return (
                      <tr key={batch.id}>
                        <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{batch.name}</td>
                        <td>{batch.total_tasks}</td>
                        <td><span style={{ color: 'var(--success)', fontWeight: 600 }}>{batch.completed_tasks}</span></td>
                        <td style={{ minWidth: 140 }}>
                          <div className="progress-bar">
                            <div className="progress-fill" style={{ width: `${pct}%`, background: pct === 100 ? 'var(--success)' : 'var(--accent)' }} />
                          </div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{pct.toFixed(0)}%</div>
                        </td>
                        <td><span className={`badge badge-${batch.status === 'completed' ? 'completed' : batch.status === 'pending' ? 'pending' : 'running'}`}>
                          {batch.status === 'completed' ? 'Concluido' : batch.status === 'pending' ? 'Pendente' : 'Executando'}
                        </span></td>
                        <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{new Date(batch.created_at).toLocaleString('pt-BR')}</td>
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

import { useState, useEffect } from 'react';
import { api } from '../services/api';

const PLATFORM_COLORS = {
  tiktok: '#f472b6', mercadolivre: '#fbbf24', shopee: '#fb923c',
  metaads: '#a78bfa', email: '#22d3ee', whatsapp: '#4ade80',
  landingpage: '#7ec850', trends: '#22d3ee', roi: '#4ade80',
  abtest: '#a78bfa', adscorer: '#fbbf24', seasonal: '#fbbf24', competitors: '#f87171',
};

export default function Analytics() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadStats(); }, []);

  async function loadStats() {
    try { setStats(await api.getStats()); } catch (e) { console.error(e); }
    setLoading(false);
  }

  if (loading) return <div style={{ padding: '40px', display: 'flex', justifyContent: 'center' }}><div className="spinner" /></div>;
  if (!stats) return <div className="page-body"><div className="card">Erro ao carregar</div></div>;

  const successRate = stats.totalTasks > 0 ? ((stats.completedTasks / stats.totalTasks) * 100).toFixed(1) : 0;
  const runningTasks = stats.totalTasks - stats.completedTasks - stats.pendingTasks;

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>Analytics</h1>
        <p className="subtitle">Metricas e desempenho da plataforma</p>
      </div>

      <div className="page-body">
        {/* Key Metrics */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Total de Anuncios</div>
            <div className="stat-value">{stats.totalAds}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Tarefas Concluidas</div>
            <div className="stat-value" style={{ background: 'linear-gradient(135deg, var(--success), #22c55e)', WebkitBackgroundClip: 'text' }}>{stats.completedTasks}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Taxa de Sucesso</div>
            <div className="stat-value" style={{ background: `linear-gradient(135deg, ${successRate >= 80 ? 'var(--success)' : successRate >= 50 ? 'var(--warning)' : 'var(--error)'}, var(--primary-lighter))`, WebkitBackgroundClip: 'text' }}>{successRate}%</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Agentes Ativos</div>
            <div className="stat-value">{stats.activeAgents}</div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid-2">
          {/* Platform Distribution */}
          <div className="card">
            <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 20 }}>Distribuicao por Plataforma</h2>
            {stats.adsByPlatform.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {stats.adsByPlatform.map((item, i) => {
                  const percentage = stats.totalAds > 0 ? (item.count / stats.totalAds) * 100 : 0;
                  const color = PLATFORM_COLORS[item.platform] || 'var(--accent)';
                  return (
                    <div key={item.platform}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{item.platform}</span>
                        <span>
                          <span style={{ fontSize: 16, fontWeight: 800, color }}>{item.count}</span>
                          <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 4 }}>({percentage.toFixed(0)}%)</span>
                        </span>
                      </div>
                      <div className="progress-bar" style={{ height: 8, borderRadius: 4 }}>
                        <div
                          className="progress-fill"
                          style={{
                            width: `${percentage}%`,
                            background: `linear-gradient(90deg, ${color}88, ${color})`,
                            borderRadius: 4,
                            transition: `width 0.6s ease ${i * 0.1}s`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px 0' }}>Sem dados ainda</p>
            )}
          </div>

          {/* Task Status */}
          <div className="card">
            <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 20 }}>Status das Tarefas</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { label: 'Concluidas', count: stats.completedTasks, color: 'var(--success)' },
                { label: 'Pendentes', count: stats.pendingTasks, color: 'var(--warning)' },
                { label: 'Em Execucao', count: runningTasks > 0 ? runningTasks : 0, color: 'var(--cyan)' },
              ].map((item) => (
                <div key={item.label} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '12px 16px', background: 'var(--bg-input)', borderRadius: 10,
                  border: '1px solid var(--border)',
                }}>
                  <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{item.label}</span>
                  <span style={{ fontSize: 20, fontWeight: 800, color: item.color }}>{item.count}</span>
                </div>
              ))}
            </div>

            {/* Success Rate */}
            <div style={{ marginTop: 24, padding: 16, background: 'var(--bg-input)', borderRadius: 10, border: '1px solid var(--border)' }}>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 }}>Taxa de Sucesso</div>
              <div className="progress-bar" style={{ height: 12, borderRadius: 6, marginBottom: 8 }}>
                <div
                  className="progress-fill"
                  style={{
                    width: `${successRate}%`,
                    background: successRate >= 80 ? 'linear-gradient(90deg, var(--success)88, var(--success))' :
                      successRate >= 50 ? 'linear-gradient(90deg, var(--warning)88, var(--warning))' :
                      'linear-gradient(90deg, var(--error)88, var(--error))',
                    borderRadius: 6,
                    transition: 'width 0.8s ease 0.2s',
                  }}
                />
              </div>
              <div style={{ fontSize: 14, fontWeight: 700, color: successRate >= 80 ? 'var(--success)' : successRate >= 50 ? 'var(--warning)' : 'var(--error)' }}>
                {successRate}%
              </div>
            </div>
          </div>
        </div>

        {/* Recent Ads Table */}
        {stats.recentAds && stats.recentAds.length > 0 && (
          <div className="card" style={{ marginTop: 8 }}>
            <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Anuncios Recentes</h2>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Produto</th>
                    <th>Plataforma</th>
                    <th>Titulo</th>
                    <th>Data</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentAds.slice(0, 8).map(ad => (
                    <tr key={ad.id}>
                      <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{ad.product}</td>
                      <td>
                        <span className="badge badge-active" style={{ background: `${PLATFORM_COLORS[ad.platform] || 'var(--accent)'}20`, color: PLATFORM_COLORS[ad.platform] || 'var(--accent)' }}>
                          {ad.platform}
                        </span>
                      </td>
                      <td style={{ maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}>{ad.title || '-'}</td>
                      <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{new Date(ad.created_at).toLocaleDateString('pt-BR')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

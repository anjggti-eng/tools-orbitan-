import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadStats(); }, []);

  async function loadStats() {
    try { setStats(await api.getStats()); } catch (e) { console.error(e); }
    setLoading(false);
  }

  if (loading) return <div style={{ padding: '40px', display: 'flex', justifyContent: 'center' }}><div className="spinner" /></div>;
  if (!stats) return <div className="page-body"><div className="card"><p>Erro ao carregar dados. Verifique se o backend esta rodando.</p></div></div>;

  const platformColors = {
    tiktok: 'var(--pink)',
    mercadolivre: 'var(--warning)',
    shopee: 'var(--orange)',
    instagram: 'var(--purple)',
    facebook: 'var(--cyan)',
  };

  const quickActions = [
    { to: '/workspace', icon: '🎯', label: 'Orquestrador', desc: 'Executar todos os agentes em pipeline', color: 'var(--accent)' },
    { to: '/workspace', icon: '🎵', label: 'Gerar TikTok', desc: 'Scripts virais com hashtags reais', color: 'var(--pink)' },
    { to: '/workspace', icon: '🛒', label: 'Mercado Livre', desc: 'Titulos SEO e descricoes otimizadas', color: 'var(--warning)' },
    { to: '/workspace', icon: '🛍️', label: 'Shopee', desc: 'Anuncios completos com keywords', color: 'var(--orange)' },
    { to: '/ad-scorer', icon: '⭐', label: 'Ad Scorer', desc: 'Avaliar qualidade dos anuncios', color: 'var(--warning)' },
    { to: '/bulk', icon: '🔄', label: 'Executor em Massa', desc: 'Gerar anuncios para multiplos produtos', color: 'var(--purple)' },
  ];

  return (
    <div className="fade-in">
      {/* Page Header */}
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1>Dashboard</h1>
            <p className="subtitle">Visao geral da sua plataforma de marketing</p>
          </div>
          <Link to="/workspace" className="btn btn-primary">+ Nova Campanha</Link>
        </div>
      </div>

      <div className="page-body">
        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">
              <span>📝</span> Anuncios Gerados
            </div>
            <div className="stat-value">{stats.totalAds}</div>
            <div className="stat-change positive">Criados automaticamente</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">
              <span>⚡</span> Tarefas Executadas
            </div>
            <div className="stat-value">{stats.totalTasks}</div>
            <div className="stat-change positive">{stats.completedTasks} concluidas</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">
              <span>🤖</span> Agentes Ativos
            </div>
            <div className="stat-value">{stats.activeAgents}</div>
            <div className="stat-change positive">IA disponiveis</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">
              <span>📋</span> Tarefas Pendentes
            </div>
            <div className="stat-value">{stats.pendingTasks}</div>
            <div className={`stat-change ${stats.pendingTasks === 0 ? 'positive' : 'negative'}`}>
              {stats.pendingTasks === 0 ? 'Tudo em dia!' : 'Aguardando execucao'}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14, color: 'var(--text-primary)' }}>
          ⚡ Acoes Rapidas
        </h2>
        <div className="grid-4" style={{ marginBottom: 28 }}>
          {quickActions.map((action, i) => (
            <Link key={i} to={action.to} className="quick-action">
              <div className="quick-action-icon" style={{ background: `${action.color}20` }}>
                {action.icon}
              </div>
              <div className="quick-action-title">{action.label}</div>
              <div className="quick-action-desc">{action.desc}</div>
            </Link>
          ))}
        </div>

        {/* Charts */}
        <div className="grid-2">
          {/* Platform Distribution */}
          <div className="card">
            <div className="card-header">
              <h2 style={{ fontSize: 15, fontWeight: 700 }}>📊 Anuncios por Plataforma</h2>
            </div>
            {stats.adsByPlatform.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {stats.adsByPlatform.map(item => (
                  <div key={item.platform}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
                        {item.platform}
                      </span>
                      <span style={{ fontSize: 13, fontWeight: 700, color: platformColors[item.platform] || 'var(--accent)' }}>
                        {item.count}
                      </span>
                    </div>
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${(item.count / stats.totalAds) * 100}%`,
                          background: `linear-gradient(90deg, ${platformColors[item.platform] || 'var(--accent)'}, var(--primary-lighter))`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state" style={{ padding: '30px 0' }}>
                <div className="icon">📝</div>
                <h3>Nenhum anuncio gerado</h3>
                <p>Va ao <Link to="/workspace" style={{ color: 'var(--accent)' }}>Workspace</Link> para criar.</p>
              </div>
            )}
          </div>

          {/* Recent Activity */}
          <div className="card">
            <div className="card-header">
              <h2 style={{ fontSize: 15, fontWeight: 700 }}>🕐 Atividade Recente</h2>
              <Link to="/tasks" className="btn btn-outline" style={{ padding: '6px 12px', fontSize: 12 }}>Ver tudo</Link>
            </div>
            {stats.recentTasks.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {stats.recentTasks.slice(0, 6).map((task, i) => (
                  <div
                    key={task.id}
                    style={{
                      padding: '12px 0',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      borderBottom: i < 5 ? '1px solid var(--border)' : 'none',
                    }}
                  >
                    <div>
                      <span style={{ fontWeight: 600, fontSize: 13, color: 'var(--text-primary)' }}>
                        {task.agent_name || task.agent_type}
                      </span>
                      <span style={{ color: 'var(--text-muted)', fontSize: 12, marginLeft: 8 }}>
                        {new Date(task.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <span className={`badge badge-${task.status}`}>{task.status}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state" style={{ padding: '30px 0' }}>
                <div className="icon">📋</div>
                <h3>Nenhuma atividade</h3>
                <p>Tarefas executadas apareceram aqui.</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Ads */}
        {stats.recentAds.length > 0 && (
          <div className="card">
            <div className="card-header">
              <h2 style={{ fontSize: 15, fontWeight: 700 }}>📝 Anuncios Recentes</h2>
              <Link to="/ads" className="btn btn-outline" style={{ padding: '6px 12px', fontSize: 12 }}>Ver todos</Link>
            </div>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Plataforma</th>
                    <th>Produto</th>
                    <th>Titulo</th>
                    <th>Data</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentAds.slice(0, 5).map(ad => (
                    <tr key={ad.id}>
                      <td>
                        <span className={`badge badge-active`} style={{ background: `${platformColors[ad.platform] || 'var(--accent)'}20`, color: platformColors[ad.platform] || 'var(--accent)' }}>
                          {ad.platform}
                        </span>
                      </td>
                      <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{ad.product}</td>
                      <td style={{ maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ad.title || '-'}</td>
                      <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                        {new Date(ad.created_at).toLocaleDateString('pt-BR')}
                      </td>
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

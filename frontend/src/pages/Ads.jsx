import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';

const PLATFORM_COLORS = {
  tiktok: 'var(--pink)',
  mercadolivre: 'var(--warning)',
  shopee: 'var(--orange)',
  metaads: 'var(--purple)',
  email: 'var(--cyan)',
  whatsapp: 'var(--success)',
  landingpage: 'var(--accent)',
  roi: 'var(--success)',
  trends: 'var(--cyan)',
  competitors: 'var(--error)',
  abtest: 'var(--purple)',
  seasonal: 'var(--warning)',
};

export default function Ads() {
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => { loadAds(); }, []);

  async function loadAds() {
    try {
      const data = await api.getAds();
      setAds(data);
    } catch (e) { console.error(e); }
    setLoading(false);
  }

  const toggleExpand = useCallback(id => {
    setExpandedId(prev => prev === id ? null : id);
  }, []);

  const filtered = filter
    ? ads.filter(a =>
        a.product?.toLowerCase().includes(filter.toLowerCase()) ||
        a.platform?.toLowerCase().includes(filter.toLowerCase()))
    : ads;

  const platformCounts = ads.reduce((acc, ad) => {
    acc[ad.platform] = (acc[ad.platform] || 0) + 1;
    return acc;
  }, {});

  if (loading) return <div style={{ padding: '40px', display: 'flex', justifyContent: 'center' }}><div className="spinner" /></div>;

  return (
    <div className="fade-in">
      {/* Page Header */}
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1>Anuncios</h1>
            <p className="subtitle">{ads.length} anuncio(s) gerado(s)</p>
          </div>
          <Link to="/workspace" className="btn btn-primary">+ Novo Anuncio</Link>
        </div>
      </div>

      <div className="page-body">
        {/* Filters */}
        <div className="card" style={{ padding: '16px 20px', marginBottom: 20 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <input
              type="text"
              placeholder="Buscar por produto ou plataforma..."
              value={filter}
              onChange={e => setFilter(e.target.value)}
              style={{ flex: 1, minWidth: 250, marginBottom: 0 }}
            />
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {Object.entries(platformCounts).map(([platform, count]) => (
                <button
                  key={platform}
                  className={`btn ${filter === platform ? 'btn-primary' : 'btn-outline'}`}
                  style={{ padding: '6px 12px', fontSize: 12 }}
                  onClick={() => setFilter(filter === platform ? '' : platform)}
                >
                  {platform} ({count})
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Ads List */}
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="icon">📝</div>
            <h3>Nenhum anuncio encontrado</h3>
            <p>Va ao Workspace para criar seu primeiro anuncio</p>
            <Link to="/workspace" className="btn btn-primary" style={{ marginTop: 16 }}>Criar Anuncio</Link>
          </div>
        ) : (
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Plataforma</th>
                    <th>Produto</th>
                    <th>Titulo</th>
                    <th>Conteudo</th>
                    <th>Data</th>
                    <th style={{ textAlign: 'right' }}>Acoes</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(ad => (
                    <tr key={ad.id} style={{ cursor: 'pointer' }} onClick={() => toggleExpand(ad.id)}>
                      <td>
                        <span className="badge badge-active" style={{ background: `${PLATFORM_COLORS[ad.platform] || 'var(--accent)'}20`, color: PLATFORM_COLORS[ad.platform] || 'var(--accent)' }}>
                          {ad.platform}
                        </span>
                      </td>
                      <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{ad.product}</td>
                      <td style={{ maxWidth: 250, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}>
                        {ad.title || '-'}
                      </td>
                      <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {[ad.script && 'Roteiro', ad.hashtags && 'Hashtags', ad.keywords && 'Keywords', ad.pricing && 'Precos', ad.email_content && 'Email', ad.messages && 'Mensagens'].filter(Boolean).join(', ') || '-'}
                      </td>
                      <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                        {new Date(ad.created_at).toLocaleDateString('pt-BR')}
                      </td>
                      <td style={{ textAlign: 'right', fontSize: 12, color: 'var(--accent)' }}>
                        {expandedId === ad.id ? 'Ocultar' : 'Expandir'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Expanded Details */}
            {expandedId && (
              <div className="fade-in" style={{ padding: '20px', borderTop: '1px solid var(--border)', background: 'var(--bg-input)' }}>
                {(() => {
                  const ad = filtered.find(a => a.id === expandedId);
                  if (!ad) return null;
                  return (
                    <div className="grid-2">
                      {ad.title && (
                        <div>
                          <div className="result-label">Titulo</div>
                          <div style={{ fontSize: 14, color: 'var(--text-primary)' }}>{ad.title}</div>
                        </div>
                      )}
                      {ad.description && (
                        <div>
                          <div className="result-label">Descricao</div>
                          <div style={{ fontSize: 14, color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>{ad.description}</div>
                        </div>
                      )}
                      {ad.hashtags && (
                        <div>
                          <div className="result-label">Hashtags</div>
                          <div style={{ fontSize: 13, color: 'var(--cyan)' }}>{ad.hashtags}</div>
                        </div>
                      )}
                      {ad.keywords && (
                        <div>
                          <div className="result-label">Keywords</div>
                          <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{ad.keywords}</div>
                        </div>
                      )}
                      {ad.pricing && (
                        <div>
                          <div className="result-label">Precificacao</div>
                          <div style={{ fontSize: 13, color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>
                            {typeof ad.pricing === 'string' ? ad.pricing : JSON.stringify(ad.pricing, null, 2)}
                          </div>
                        </div>
                      )}
                      {ad.script && (
                        <div>
                          <div className="result-label">Roteiro</div>
                          <div style={{ fontSize: 13, color: 'var(--text-secondary)', whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>{ad.script}</div>
                        </div>
                      )}
                      {ad.email_content && (
                        <div>
                          <div className="result-label">Email</div>
                          <div style={{ fontSize: 13, color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>{ad.email_content}</div>
                        </div>
                      )}
                      {ad.messages && (
                        <div>
                          <div className="result-label">Mensagens</div>
                          <div style={{ fontSize: 13, color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>{ad.messages}</div>
                        </div>
                      )}
                      {ad.guide && (
                        <div>
                          <div className="result-label">Guia</div>
                          <div style={{ fontSize: 13, color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>{ad.guide}</div>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

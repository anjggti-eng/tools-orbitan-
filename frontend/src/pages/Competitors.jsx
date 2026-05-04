import { useState, useEffect } from 'react';
import { api } from '../services/api';

export default function Competitors() {
  const [competitors, setCompetitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [url, setUrl] = useState('');
  const [produto, setProduto] = useState('');
  const [running, setRunning] = useState(false);

  useEffect(() => { loadCompetitors(); }, []);

  async function loadCompetitors() {
    try {
      const data = await api.getCompetitors();
      setCompetitors(data);
    } catch (e) { console.error(e); }
    setLoading(false);
  }

  async function handleAdd(e) {
    e.preventDefault();
    if (!url || !produto) return;
    setRunning(true);
    try {
      await api.createTask('competitors', { urls: [url], produto });
      setTimeout(loadCompetitors, 4000);
    } catch (err) {
      console.error(err);
    }
    setRunning(false);
    setUrl('');
    setProduto('');
  }

  function parseJson(str) {
    try { return JSON.parse(str); } catch { return str; }
  }

  if (loading) return <div style={{ padding: '40px', display: 'flex', justifyContent: 'center' }}><div className="spinner" /></div>;

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>Monitor de Concorrentes</h1>
        <p className="subtitle">Acompanhe precos e produtos dos seus concorrentes</p>
      </div>

      <div className="page-body">
        {/* Add Competitor Form */}
        <div className="card" style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>➕ Adicionar Concorrente</h2>
          <form onSubmit={handleAdd}>
            <div className="form-row">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>URL do Concorrente</label>
                <input type="text" placeholder="https://mercadolivre.com.br/..." value={url} onChange={e => setUrl(e.target.value)} required />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Produto para Comparacao</label>
                <input type="text" placeholder="Ex: Fone Bluetooth TWS" value={produto} onChange={e => setProduto(e.target.value)} required />
              </div>
            </div>
            <div className="form-footer">
              <button type="submit" className="btn btn-primary" disabled={running || !url || !produto}>
                {running ? 'Analisando...' : 'Analisar Concorrente'}
              </button>
            </div>
          </form>
        </div>

        {/* Competitors List */}
        {competitors.length === 0 ? (
          <div className="empty-state">
            <div className="icon">🔍</div>
            <h3>Nenhum concorrente monitorado</h3>
            <p>Adicione URLs de concorrentes para comecar a monitorar</p>
          </div>
        ) : (
          <div className="grid-2">
            {competitors.map(comp => {
              const products = comp.products ? parseJson(comp.products) : [];
              const prices = comp.prices ? parseJson(comp.prices) : {};
              const strengths = comp.strengths ? parseJson(comp.strengths) : [];
              const weaknesses = comp.weaknesses ? parseJson(comp.weaknesses) : [];
              return (
                <div key={comp.id} className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                    <div>
                      <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>{comp.name || 'Concorrente'}</h3>
                      <span className="badge badge-active">{comp.platform || 'web'}</span>
                    </div>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      {comp.last_checked ? new Date(comp.last_checked).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '-'}
                    </span>
                  </div>

                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16, wordBreak: 'break-all', fontFamily: 'monospace' }}>{comp.url}</p>

                  {products.length > 0 && (
                    <div style={{ marginBottom: 16 }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent)', marginBottom: 8 }}>Produtos Encontrados</div>
                      {products.map((p, i) => (
                        <div key={i} style={{
                          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                          padding: '8px 12px', marginBottom: 6,
                          background: 'var(--bg-input)', borderRadius: 8, border: '1px solid var(--border)',
                        }}>
                          <span style={{ fontSize: 13, color: 'var(--text-primary)' }}>{p.nome || p.name || p}</span>
                          <span style={{ fontWeight: 700, color: 'var(--success)', fontSize: 13 }}>
                            {p.preco || p.price || ''}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {prices && (prices.media || prices.menor) && (
                    <div style={{ marginBottom: 16, padding: 12, background: 'var(--bg-input)', borderRadius: 10, border: '1px solid var(--border)' }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--warning)', marginBottom: 10 }}>Analise de Precos</div>
                      <div className="grid-2" style={{ gap: 12 }}>
                        {prices.media && (
                          <div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Media</div>
                            <div style={{ fontWeight: 700, fontSize: 16 }}>R$ {prices.media}</div>
                          </div>
                        )}
                        {prices.menor && (
                          <div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Menor</div>
                            <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--success)' }}>R$ {prices.menor}</div>
                          </div>
                        )}
                        {prices.maior && (
                          <div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Maior</div>
                            <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--error)' }}>R$ {prices.maior}</div>
                          </div>
                        )}
                        {prices.total && (
                          <div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Total</div>
                            <div style={{ fontWeight: 700, fontSize: 16 }}>{prices.total} itens</div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {(strengths.length > 0 || weaknesses.length > 0) && (
                    <div className="grid-2" style={{ gap: 12 }}>
                      {strengths.length > 0 && (
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--success)', marginBottom: 8 }}>Pontos Fortes</div>
                          {strengths.map((s, i) => (
                            <div key={i} style={{ fontSize: 12, color: 'var(--text-secondary)', padding: '3px 0' }}>• {s}</div>
                          ))}
                        </div>
                      )}
                      {weaknesses.length > 0 && (
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--error)', marginBottom: 8 }}>Pontos Fracos</div>
                          {weaknesses.map((w, i) => (
                            <div key={i} style={{ fontSize: 12, color: 'var(--text-secondary)', padding: '3px 0' }}>• {w}</div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

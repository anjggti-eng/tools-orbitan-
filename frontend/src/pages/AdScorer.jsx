import { useState, useEffect, useRef } from 'react';
import { api, ws } from '../services/api';

export default function AdScorer() {
  const [input, setInput] = useState({ produto: '', titulo: '', descricao: '', imagem_url: '', video_url: '', plataforma: '', preco: '' });
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);
  const [logs, setLogs] = useState([]);
  const taskIdRef = useRef(null);

  useEffect(() => {
    const handler = (msg) => {
      if (msg.taskId !== taskIdRef.current) return;
      if (msg.type === 'log') setLogs(prev => [...prev, msg.message]);
      if (msg.type === 'task_completed') {
        setRunning(false);
        setResult(msg.result);
        setLogs(prev => [...prev, 'Analise concluida!']);
      }
      if (msg.type === 'task_error') {
        setRunning(false);
        setResult({ error: msg.error });
        setLogs(prev => [...prev, `Erro: ${msg.error}`]);
      }
    };
    ws.onMessage(handler);
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!input.titulo && !input.descricao && !input.imagem_url) {
      alert('Preencha pelo menos: titulo, descricao ou URL da imagem');
      return;
    }
    setRunning(true);
    setResult(null);
    setLogs(['Analisando anuncio...']);

    const payload = {
      produto: input.produto || '',
      titulo: input.titulo || '',
      descricao: input.descricao || '',
      imagem_url: input.imagem_url || '',
      video_url: input.video_url || '',
      plataforma: input.plataforma || '',
      preco: input.preco ? parseFloat(input.preco) : undefined,
    };

    try {
      const res = await api.createTask('adscorer', payload);
      taskIdRef.current = res.taskId;
    } catch (err) {
      setRunning(false);
      setLogs(prev => [...prev, `Erro ao iniciar: ${err.message}`]);
    }
  }

  const getGrade = (score) => {
    if (score >= 90) return { letter: 'S+', color: 'var(--success)', msg: 'Anuncio IRRESISTIVEL!' };
    if (score >= 80) return { letter: 'A', color: 'var(--success)', msg: 'Excelente - poucas melhorias' };
    if (score >= 70) return { letter: 'B', color: 'var(--cyan)', msg: 'Bom - alguns ajustes necessarios' };
    if (score >= 60) return { letter: 'C', color: 'var(--warning)', msg: 'Medio - melhorias importantes' };
    if (score >= 40) return { letter: 'D', color: 'var(--orange)', msg: 'Fraco - revisao necessaria' };
    return { letter: 'F', color: 'var(--error)', msg: 'Ruim - refazer o anuncio' };
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>Ad Scorer</h1>
        <p className="subtitle">Analise seu anuncio e receba uma nota 0-100 com melhorias especificas</p>
      </div>

      <div className="page-body">
        <div className="grid-2">
          {/* Form */}
          <div className="card">
            <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 18 }}>Seu Anuncio</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Nome do Produto</label>
                <input type="text" value={input.produto} onChange={e => setInput({...input, produto: e.target.value})} placeholder="Ex: Fone Bluetooth TWS Pro" />
              </div>
              <div className="form-group">
                <label>Titulo do Anuncio *</label>
                <input type="text" value={input.titulo} onChange={e => setInput({...input, titulo: e.target.value})} placeholder="Ex: Fone Bluetooth - 50% OFF So Hoje!" />
              </div>
              <div className="form-group">
                <label>Descricao *</label>
                <textarea value={input.descricao} onChange={e => setInput({...input, descricao: e.target.value})} placeholder="Descricao completa do anuncio..." />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>URL da Imagem</label>
                  <input type="text" value={input.imagem_url} onChange={e => setInput({...input, imagem_url: e.target.value})} placeholder="https://exemplo.com/imagem.jpg" />
                </div>
                <div className="form-group">
                  <label>URL do Video</label>
                  <input type="text" value={input.video_url} onChange={e => setInput({...input, video_url: e.target.value})} placeholder="https://exemplo.com/video.mp4" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Plataforma</label>
                  <select value={input.plataforma} onChange={e => setInput({...input, plataforma: e.target.value})}>
                    <option value="">Generica</option>
                    <option value="tiktok">TikTok</option>
                    <option value="mercadolivre">Mercado Livre</option>
                    <option value="shopee">Shopee</option>
                    <option value="instagram">Instagram</option>
                    <option value="facebook">Facebook</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Preco (R$)</label>
                  <input type="number" value={input.preco} onChange={e => setInput({...input, preco: e.target.value})} placeholder="89.90" />
                </div>
              </div>
              <div className="form-footer">
                <button type="submit" className="btn btn-primary" disabled={running}>
                  {running ? 'Analisando...' : 'Analisar Anuncio'}
                </button>
              </div>
            </form>
          </div>

          {/* Results */}
          <div>
            {result && !result.error && (
              <div className="card scale-in">
                <div style={{ textAlign: 'center', marginBottom: 20 }}>
                  <div style={{
                    width: 100, height: 100, borderRadius: '50%', margin: '0 auto 10px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: `radial-gradient(circle, ${getGrade(result.nota_geral).color}22, transparent)`,
                    border: `3px solid ${getGrade(result.nota_geral).color}`,
                    boxShadow: `0 0 30px ${getGrade(result.nota_geral).color}33`,
                  }}>
                    <span style={{ fontSize: 36, fontWeight: 900, color: getGrade(result.nota_geral).color }}>
                      {result.nota_geral}
                    </span>
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: getGrade(result.nota_geral).color }}>
                    Nota {getGrade(result.nota_geral).letter}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                    {getGrade(result.nota_geral).msg}
                  </div>
                </div>

                {/* Score Breakdown */}
                {result.detalhes && (() => {
                  const d = typeof result.detalhes === 'string' ? JSON.parse(result.detalhes) : result.detalhes;
                  const labels = { titulo: 'Titulo', descricao: 'Descricao', midia: 'Midia', urgencia: 'Urgencia', prova_social: 'Prova Social', cta: 'Call to Action', precificacao: 'Precificacao', emocao: 'Emocao', seo: 'SEO' };
                  return (
                    <>
                      <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 12, color: 'var(--text-primary)' }}>Detalhamento</div>
                      {Object.entries(d).filter(([k]) => k !== 'overall').map(([key, val]) => (
                        <div key={key} style={{ marginBottom: 10 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{labels[key] || key}</span>
                            <span style={{ fontSize: 12, fontWeight: 700, color: val >= 70 ? 'var(--success)' : val >= 50 ? 'var(--warning)' : 'var(--error)' }}>{val}/100</span>
                          </div>
                          <div className="progress-bar">
                            <div className="progress-fill" style={{ width: `${val}%`, background: val >= 70 ? 'var(--success)' : val >= 50 ? 'var(--warning)' : 'var(--error)' }} />
                          </div>
                        </div>
                      ))}
                    </>
                  );
                })()}

                {/* Checklist */}
                {result.checklist && (() => {
                  const checklist = typeof result.checklist === 'string' ? JSON.parse(result.checklist) : result.checklist;
                  const passed = checklist.filter(c => c.ok).length;
                  return (
                    <>
                      <div className="section-divider" />
                      <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 12, color: 'var(--text-primary)' }}>
                        Checklist: {passed}/{checklist.length}
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 12px' }}>
                        {checklist.map((item, i) => (
                          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 0', fontSize: 12 }}>
                            <span>{item.ok ? '✅' : '❌'}</span>
                            <span style={{ color: item.ok ? 'var(--text-primary)' : 'var(--text-muted)' }}>{item.item}</span>
                          </div>
                        ))}
                      </div>
                    </>
                  );
                })()}

                {/* Improvements */}
                {result.melhorias && (() => {
                  const melhorias = typeof result.melhorias === 'string' ? JSON.parse(result.melhorias) : result.melhorias;
                  if (melhorias.length === 0) return null;
                  return (
                    <>
                      <div className="section-divider" />
                      <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 12, color: 'var(--text-primary)' }}>Melhorias Sugeridas</div>
                      {melhorias.map((m, i) => (
                        <div key={i} style={{ padding: '10px', marginBottom: 8, background: 'var(--bg-input)', borderRadius: 8, border: '1px solid var(--border)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                            <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--warning)' }}>{m.area}</span>
                            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{m.atual}/100</span>
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{m.acao}</div>
                        </div>
                      ))}
                    </>
                  );
                })()}
              </div>
            )}

            {result && result.error && (
              <div className="card scale-in" style={{ borderColor: 'var(--error)' }}>
                <h2 style={{ color: 'var(--error)', fontSize: 16 }}>Erro</h2>
                <p style={{ color: 'var(--text-secondary)', marginTop: 8 }}>{result.error}</p>
              </div>
            )}

            {logs.length > 0 && (
              <div className="card" style={{ marginTop: 16 }}>
                <h2 style={{ fontSize: 14, fontWeight: 700, color: 'var(--accent)', marginBottom: 12 }}>Log</h2>
                <div className="log-panel">
                  {logs.map((log, i) => (
                    <div key={i} className="log-line">{log}</div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

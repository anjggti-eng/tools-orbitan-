import { useState, useEffect } from 'react';

const FORMATS = [
  { id: 'xml', name: 'XML', icon: '📄', color: 'var(--accent)', desc: 'Padrao universal para integracao com sistemas' },
  { id: 'csv', name: 'CSV', icon: '📊', color: 'var(--success)', desc: 'Abre diretamente no Excel para analise' },
  { id: 'json', name: 'JSON', icon: '🔧', color: 'var(--purple)', desc: 'Formato estruturado para desenvolvedores' },
];

export default function Export() {
  const [stats, setStats] = useState(null);
  const [email, setEmail] = useState('');
  const [format, setFormat] = useState('xml');
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetch('/api/stats').then(r => r.json()).then(setStats).catch(() => {});
  }, []);

  function download(formatType) {
    const url = `/api/tasks/export/${formatType}?type=${filter}`;
    const a = document.createElement('a');
    a.href = url;
    a.download = `ads_export.${formatType}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setMessage(`Download de ${formatType.toUpperCase()} iniciado!`);
    setTimeout(() => setMessage(''), 3000);
  }

  async function handleSendEmail(e) {
    e.preventDefault();
    if (!email) return;
    setSending(true);
    setMessage('');
    try {
      const res = await fetch('/api/tasks/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, format, subject: 'Tools Orbitan - Export de Anuncios' }),
      });
      const data = await res.json();
      setMessage(data.success ? data.message : `Erro: ${data.error}`);
    } catch (err) {
      setMessage('Erro ao enviar');
    }
    setSending(false);
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>Exportar Dados</h1>
        <p className="subtitle">
          {stats ? `${stats.totalAds} anuncio(s) disponivel(is) para exportacao` : 'Carregando...'}
        </p>
      </div>

      <div className="page-body">
        {/* Quick Download */}
        <div className="card" style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Download Direto</h2>
          <div className="form-row" style={{ marginBottom: 16 }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Filtrar por plataforma</label>
              <select value={filter} onChange={e => setFilter(e.target.value)}>
                <option value="all">Todas as plataformas</option>
                <option value="tiktok">TikTok</option>
                <option value="mercadolivre">Mercado Livre</option>
                <option value="shopee">Shopee</option>
                <option value="metaads">Meta Ads</option>
                <option value="email">Email Marketing</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="landingpage">Landing Page</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {FORMATS.map(f => (
              <button
                key={f.id}
                className="btn btn-outline"
                onClick={() => download(f.id)}
                style={{ minWidth: 140, borderColor: f.color, color: f.color }}
              >
                {f.icon} {f.name}
              </button>
            ))}
          </div>
          {message && message.includes('Download') && (
            <p style={{ marginTop: 12, fontSize: 13, color: 'var(--success)' }}>{message}</p>
          )}
        </div>

        <div className="grid-2">
          {/* Email Export */}
          <div className="card">
            <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 18 }}>Enviar por Email</h2>
            <form onSubmit={handleSendEmail}>
              <div className="form-group">
                <label>Email</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="seu@email.com" required />
              </div>
              <div className="form-group">
                <label>Formato</label>
                <select value={format} onChange={e => setFormat(e.target.value)}>
                  <option value="xml">XML</option>
                  <option value="csv">CSV</option>
                  <option value="json">JSON</option>
                </select>
              </div>
              <div className="form-footer">
                <button type="submit" className="btn btn-primary" disabled={sending || !email}>
                  {sending ? 'Enviando...' : 'Enviar por Email'}
                </button>
              </div>
            </form>
            {message && !message.includes('Download') && (
              <p style={{ marginTop: 12, fontSize: 13, color: message.includes('Erro') ? 'var(--error)' : 'var(--success)' }}>
                {message}
              </p>
            )}
          </div>

          {/* Format Info */}
          <div className="card">
            <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 18 }}>Formatos Disponiveis</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {FORMATS.map(f => (
                <div key={f.id} style={{
                  padding: 14, background: 'var(--bg-input)', borderRadius: 10,
                  border: `1px solid ${f.color}33`,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                    <span style={{ fontSize: 18 }}>{f.icon}</span>
                    <span style={{ fontWeight: 700, fontSize: 14, color: f.color }}>{f.name}</span>
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect, useCallback, useRef } from 'react';
import { api, ws } from '../services/api';

const AGENT_CATEGORIES = [
  {
    id: 'orquest',
    label: 'Orquestracao',
    icon: '🎯',
    agents: [
      { id: 'orchestrator', name: 'Orquestrador', desc: 'Coordena todos os 13 agentes em pipeline inteligente', color: '#7ec850', featured: true },
    ],
  },
  {
    id: 'marketplace',
    label: 'Marketplaces',
    icon: '🛒',
    agents: [
      { id: 'mercadolivre', name: 'Mercado Livre', desc: 'Titulos SEO, descricoes e estrategia de preco', color: '#fbbf24' },
      { id: 'shopee', name: 'Shopee', desc: 'Anuncios completos com keywords e promocoes', color: '#fb923c' },
    ],
  },
  {
    id: 'social',
    label: 'Redes Sociais',
    icon: '📱',
    agents: [
      { id: 'tiktok', name: 'TikTok', desc: 'Scripts virais, hashtags e guia de producao', color: '#f472b6' },
      { id: 'metaads', name: 'Meta Ads', desc: 'Anuncios para Facebook e Instagram', color: '#a78bfa' },
    ],
  },
  {
    id: 'research',
    label: 'Pesquisa',
    icon: '🔍',
    agents: [
      { id: 'trends', name: 'Tendencias', desc: 'Keywords, tendencias e oportunidades', color: '#22d3ee' },
      { id: 'competitors', name: 'Concorrentes', desc: 'Analise de precos e estrategias', color: '#f87171' },
    ],
  },
  {
    id: 'optimize',
    label: 'Otimizacao',
    icon: '⚡',
    agents: [
      { id: 'roi', name: 'ROI', desc: 'Calculo de ROI e projecoes de lucro', color: '#4ade80' },
      { id: 'abtest', name: 'Teste A/B', desc: 'Testes para titulos, imagens e CTAs', color: '#a78bfa' },
      { id: 'adscorer', name: 'Ad Scorer', desc: 'Nota 0-100 e melhorias especificas', color: '#fbbf24' },
    ],
  },
  {
    id: 'channels',
    label: 'Canais Diretos',
    icon: '📣',
    agents: [
      { id: 'email', name: 'Email', desc: 'Campanhas com sequencias e templates', color: '#22d3ee' },
      { id: 'whatsapp', name: 'WhatsApp', desc: 'Mensagens e estrategias de vendas', color: '#4ade80' },
    ],
  },
  {
    id: 'planning',
    label: 'Planejamento',
    icon: '📅',
    agents: [
      { id: 'seasonal', name: 'Calendario Sazonal', desc: 'Campanhas e datas comerciais', color: '#fbbf24' },
      { id: 'landingpage', name: 'Landing Page', desc: 'Estrutura e copywriting para vendas', color: '#7ec850' },
    ],
  },
];

const ALL_AGENTS = AGENT_CATEGORIES.flatMap(c => c.agents);

export default function Workspace() {
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [input, setInput] = useState({});
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);
  const [logs, setLogs] = useState([]);
  const [activeTab, setActiveTab] = useState('agentes');
  const taskIdRef = useRef(null);
  const logsEndRef = useRef(null);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  useEffect(() => {
    const handler = (msg) => {
      if (msg.taskId !== taskIdRef.current) return;
      if (msg.type === 'log') setLogs(prev => [...prev, msg.message]);
      if (msg.type === 'task_completed') {
        setRunning(false);
        setResult(msg.result);
        setLogs(prev => [...prev, 'Tarefa concluida com sucesso!']);
        setActiveTab('resultado');
      }
      if (msg.type === 'task_error') {
        setRunning(false);
        setResult({ error: msg.error });
        setLogs(prev => [...prev, `Erro: ${msg.error}`]);
      }
    };
    ws.onMessage(handler);
  }, []);

  const handleAgentSelect = useCallback(agentId => {
    setSelectedAgent(agentId);
    setInput({});
    setResult(null);
    setLogs([]);
    setActiveTab('formulario');
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!selectedAgent) return;

    setRunning(true);
    setResult(null);
    setLogs(['Iniciando agente...']);

    const payload = { ...input };
    if (selectedAgent === 'competitors') {
      payload.urls = input.urls?.split('\n').filter(u => u.trim()) || [];
    }
    if (selectedAgent === 'tiktok' && input.caracteristicas) {
      payload.caracteristicas = input.caracteristicas.split('\n').filter(c => c.trim());
    }
    if (selectedAgent === 'landingpage' && input.beneficios) {
      payload.beneficios = input.beneficios.split('\n').filter(b => b.trim());
    }

    try {
      const res = await api.createTask(selectedAgent, payload);
      taskIdRef.current = res.taskId;
    } catch (err) {
      setRunning(false);
      setLogs(prev => [...prev, `Erro ao iniciar: ${err.message}`]);
    }
  }

  function renderFields() {
    if (!selectedAgent) return null;

    const common = (
      <div className="form-group">
        <label>Nome do Produto *</label>
        <input
          type="text"
          value={input.produto || ''}
          onChange={e => setInput({ ...input, produto: e.target.value })}
          placeholder="Ex: Fone Bluetooth TWS Pro"
        />
      </div>
    );

    switch (selectedAgent) {
      case 'orchestrator':
        return (
          <>
            {common}
            <div className="form-row">
              <div className="form-group">
                <label>Nicho / Segmento</label>
                <input type="text" value={input.nicho || ''} onChange={e => setInput({ ...input, nicho: e.target.value })} placeholder="Ex: Tecnologia, Moda, Beleza" />
              </div>
              <div className="form-group">
                <label>Preco de Venda (R$)</label>
                <input type="number" value={input.preco || ''} onChange={e => setInput({ ...input, preco: parseFloat(e.target.value) })} placeholder="99.90" />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Custo do Produto (R$)</label>
                <input type="number" value={input.custo || ''} onChange={e => setInput({ ...input, custo: parseFloat(e.target.value) })} placeholder="40.00" />
              </div>
              <div className="form-group">
                <label>Investimento em Ads (R$)</label>
                <input type="number" value={input.investimento || ''} onChange={e => setInput({ ...input, investimento: parseFloat(e.target.value) })} placeholder="1000" />
              </div>
            </div>
            <div className="form-group">
              <label>Modo de Execucao</label>
              <select value={input.modo || 'completo'} onChange={e => setInput({ ...input, modo: e.target.value })}>
                <option value="completo">🎯 Completo — Todos os 13 agentes</option>
                <option value="rapido">⚡ Rapido — Top 5 agentes</option>
                <option value="marketplace">🛒 Marketplace — ML + Shopee</option>
                <option value="redes_sociais">📱 Redes Sociais — TikTok + Meta</option>
              </select>
            </div>
            <div className="form-group">
              <label>Objetivo Principal</label>
              <select value={input.objetivo || 'vendas'} onChange={e => setInput({ ...input, objetivo: e.target.value })}>
                <option value="vendas">Vendas diretas</option>
                <option value="trafego">Trafego</option>
                <option value="engajamento">Engajamento</option>
                <option value="branding">Branding</option>
              </select>
            </div>
          </>
        );

      case 'tiktok':
        return (
          <>
            {common}
            <div className="form-row">
              <div className="form-group">
                <label>Publico Alvo</label>
                <input type="text" value={input.publico || ''} onChange={e => setInput({ ...input, publico: e.target.value })} placeholder="Ex: Jovens 18-25 anos" />
              </div>
              <div className="form-group">
                <label>Preco (R$)</label>
                <input type="number" value={input.preco || ''} onChange={e => setInput({ ...input, preco: parseFloat(e.target.value) })} placeholder="89.90" />
              </div>
            </div>
            <div className="form-group">
              <label>Objetivo</label>
              <select value={input.objetivo || 'vendas'} onChange={e => setInput({ ...input, objetivo: e.target.value })}>
                <option value="vendas">Vendas diretas</option>
                <option value="engajamento">Engajamento</option>
                <option value="branding">Branding</option>
              </select>
            </div>
            <div className="form-group">
              <label>Caracteristicas (uma por linha)</label>
              <textarea value={input.caracteristicas || ''} onChange={e => setInput({ ...input, caracteristicas: e.target.value })} placeholder="Som cristalino&#10;Bateria 8 horas&#10;Resistente a agua" />
            </div>
          </>
        );

      case 'mercadolivre':
        return (
          <>
            {common}
            <div className="form-row">
              <div className="form-group">
                <label>Categoria</label>
                <select value={input.categoria || ''} onChange={e => setInput({ ...input, categoria: e.target.value })}>
                  <option value="">Selecione...</option>
                  <option value="eletronicos">Eletronicos</option>
                  <option value="moda">Moda</option>
                  <option value="casa">Casa e Decoracao</option>
                  <option value="esportes">Esportes</option>
                  <option value="beleza">Beleza</option>
                </select>
              </div>
              <div className="form-group">
                <label>Condicao</label>
                <select value={input.condicao || 'new'} onChange={e => setInput({ ...input, condicao: e.target.value })}>
                  <option value="new">Novo</option>
                  <option value="used">Usado</option>
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Preco de Venda (R$)</label>
                <input type="number" value={input.preco || ''} onChange={e => setInput({ ...input, preco: parseFloat(e.target.value) })} placeholder="99.90" />
              </div>
              <div className="form-group">
                <label>Custo (R$)</label>
                <input type="number" value={input.custo || ''} onChange={e => setInput({ ...input, custo: parseFloat(e.target.value) })} placeholder="40.00" />
              </div>
            </div>
            <div className="form-group">
              <label>Estoque</label>
              <input type="number" value={input.estoque || ''} onChange={e => setInput({ ...input, estoque: parseInt(e.target.value) })} placeholder="100" />
            </div>
          </>
        );

      case 'shopee':
        return (
          <>
            {common}
            <div className="form-row">
              <div className="form-group">
                <label>Preco (R$)</label>
                <input type="number" value={input.preco || ''} onChange={e => setInput({ ...input, preco: parseFloat(e.target.value) })} placeholder="49.90" />
              </div>
              <div className="form-group">
                <label>Custo (R$)</label>
                <input type="number" value={input.custo || ''} onChange={e => setInput({ ...input, custo: parseFloat(e.target.value) })} placeholder="20.00" />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Categoria</label>
                <input type="text" value={input.categoria || ''} onChange={e => setInput({ ...input, categoria: e.target.value })} placeholder="Ex: Eletronicos" />
              </div>
              <div className="form-group">
                <label>Estoque</label>
                <input type="number" value={input.estoque || ''} onChange={e => setInput({ ...input, estoque: parseInt(e.target.value) })} placeholder="50" />
              </div>
            </div>
          </>
        );

      case 'metaads':
        return (
          <>
            {common}
            <div className="form-row">
              <div className="form-group">
                <label>Preco (R$)</label>
                <input type="number" value={input.preco || ''} onChange={e => setInput({ ...input, preco: parseFloat(e.target.value) })} placeholder="99.90" />
              </div>
              <div className="form-group">
                <label>Objetivo</label>
                <select value={input.objetivo || 'vendas'} onChange={e => setInput({ ...input, objetivo: e.target.value })}>
                  <option value="vendas">Vendas</option>
                  <option value="trafego">Trafego</option>
                  <option value="engajamento">Engajamento</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Publico Alvo</label>
              <input type="text" value={input.publico || ''} onChange={e => setInput({ ...input, publico: e.target.value })} placeholder="Ex: Mulheres 25-40 anos" />
            </div>
          </>
        );

      case 'trends':
        return (
          <>
            {common}
            <div className="form-row">
              <div className="form-group">
                <label>Nicho / Segmento</label>
                <input type="text" value={input.nicho || ''} onChange={e => setInput({ ...input, nicho: e.target.value })} placeholder="Ex: Tecnologia, Moda, Casa" />
              </div>
              <div className="form-group">
                <label>Mercado</label>
                <select value={input.mercado || 'brasil'} onChange={e => setInput({ ...input, mercado: e.target.value })}>
                  <option value="brasil">Brasil</option>
                  <option value="latam">America Latina</option>
                  <option value="global">Global</option>
                </select>
              </div>
            </div>
          </>
        );

      case 'competitors':
        return (
          <>
            {common}
            <div className="form-group">
              <label>URLs dos Concorrentes (uma por linha)</label>
              <textarea
                value={input.urls || ''}
                onChange={e => setInput({ ...input, urls: e.target.value })}
                placeholder={"https://mercadolivre.com.br/...\nhttps://shopee.com.br/...\nhttps://amazon.com.br/..."}
                style={{ minHeight: 100 }}
              />
            </div>
            <div className="form-group">
              <label>Nicho (opcional)</label>
              <input type="text" value={input.nicho || ''} onChange={e => setInput({ ...input, nicho: e.target.value })} placeholder="Ex: Eletronicos" />
            </div>
          </>
        );

      case 'roi':
        return (
          <>
            {common}
            <div className="form-row">
              <div className="form-group">
                <label>Preco de Venda (R$)</label>
                <input type="number" value={input.preco || ''} onChange={e => setInput({ ...input, preco: parseFloat(e.target.value) })} placeholder="99.90" />
              </div>
              <div className="form-group">
                <label>Custo do Produto (R$)</label>
                <input type="number" value={input.custo || ''} onChange={e => setInput({ ...input, custo: parseFloat(e.target.value) })} placeholder="40.00" />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Investimento em Ads (R$)</label>
                <input type="number" value={input.investimento || ''} onChange={e => setInput({ ...input, investimento: parseFloat(e.target.value) })} placeholder="1000" />
              </div>
              <div className="form-group">
                <label>Plataforma Principal</label>
                <select value={input.plataforma || ''} onChange={e => setInput({ ...input, plataforma: e.target.value })}>
                  <option value="">Todas</option>
                  <option value="TikTok">TikTok</option>
                  <option value="Mercado Livre">Mercado Livre</option>
                  <option value="Shopee">Shopee</option>
                </select>
              </div>
            </div>
          </>
        );

      case 'abtest':
        return (
          <>
            {common}
            <div className="form-group">
              <label>Plataforma</label>
              <select value={input.plataforma || ''} onChange={e => setInput({ ...input, plataforma: e.target.value })}>
                <option value="">Todas</option>
                <option value="TikTok">TikTok</option>
                <option value="Mercado Livre">Mercado Livre</option>
                <option value="Shopee">Shopee</option>
              </select>
            </div>
            <div className="form-group">
              <label>Objetivo do Teste</label>
              <select value={input.objetivo || 'Vendas'} onChange={e => setInput({ ...input, objetivo: e.target.value })}>
                <option value="Vendas">Vendas</option>
                <option value="Engajamento">Engajamento</option>
                <option value="Cliques">Cliques</option>
              </select>
            </div>
            <div className="form-group">
              <label>Preco (R$)</label>
              <input type="number" value={input.preco || ''} onChange={e => setInput({ ...input, preco: parseFloat(e.target.value) })} placeholder="99.90" />
            </div>
          </>
        );

      case 'email':
        return (
          <>
            {common}
            <div className="form-row">
              <div className="form-group">
                <label>Preco (R$)</label>
                <input type="number" value={input.preco || ''} onChange={e => setInput({ ...input, preco: parseFloat(e.target.value) })} placeholder="99.90" />
              </div>
              <div className="form-group">
                <label>Tipo de Campanha</label>
                <select value={input.tipo || 'promocional'} onChange={e => setInput({ ...input, tipo: e.target.value })}>
                  <option value="promocional">Promocional</option>
                  <option value="boas-vindas">Boas-vindas</option>
                  <option value="reativacao">Reativacao</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Publico Alvo</label>
              <input type="text" value={input.publico || ''} onChange={e => setInput({ ...input, publico: e.target.value })} placeholder="Ex: Clientes ativos" />
            </div>
          </>
        );

      case 'whatsapp':
        return (
          <>
            {common}
            <div className="form-row">
              <div className="form-group">
                <label>Preco (R$)</label>
                <input type="number" value={input.preco || ''} onChange={e => setInput({ ...input, preco: parseFloat(e.target.value) })} placeholder="99.90" />
              </div>
              <div className="form-group">
                <label>Tipo</label>
                <select value={input.tipo || 'vendas'} onChange={e => setInput({ ...input, tipo: e.target.value })}>
                  <option value="vendas">Vendas</option>
                  <option value="pos-venda">Pos-venda</option>
                  <option value="reativacao">Reativacao</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Publico Alvo</label>
              <input type="text" value={input.publico || ''} onChange={e => setInput({ ...input, publico: e.target.value })} placeholder="Ex: Leads quentes" />
            </div>
          </>
        );

      case 'landingpage':
        return (
          <>
            {common}
            <div className="form-group">
              <label>Preco (R$)</label>
              <input type="number" value={input.preco || ''} onChange={e => setInput({ ...input, preco: parseFloat(e.target.value) })} placeholder="149.90" />
            </div>
            <div className="form-group">
              <label>Beneficios (um por linha)</label>
              <textarea value={input.beneficios || ''} onChange={e => setInput({ ...input, beneficios: e.target.value })} placeholder="Qualidade premium&#10;Garantia 30 dias&#10;Frete gratis" />
            </div>
          </>
        );

      case 'seasonal':
        return (
          <>
            {common}
            <div className="form-group">
              <label>Nicho</label>
              <input type="text" value={input.nicho || ''} onChange={e => setInput({ ...input, nicho: e.target.value })} placeholder="Ex: Tecnologia, Moda" />
            </div>
          </>
        );

      case 'adscorer':
        return (
          <>
            <div className="form-group">
              <label>Nome do Produto</label>
              <input type="text" value={input.produto || ''} onChange={e => setInput({...input, produto: e.target.value})} placeholder="Ex: Fone Bluetooth TWS Pro" />
            </div>
            <div className="form-group">
              <label>Titulo do Anuncio *</label>
              <input type="text" value={input.titulo || ''} onChange={e => setInput({...input, titulo: e.target.value})} placeholder="Ex: Fone Bluetooth - 50% OFF So Hoje!" />
            </div>
            <div className="form-group">
              <label>Descricao *</label>
              <textarea value={input.descricao || ''} onChange={e => setInput({...input, descricao: e.target.value})} placeholder="Descricao completa do anuncio..." />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Plataforma</label>
                <select value={input.plataforma || ''} onChange={e => setInput({...input, plataforma: e.target.value})}>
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
                <input type="number" value={input.preco || ''} onChange={e => setInput({...input, preco: parseFloat(e.target.value)})} placeholder="89.90" />
              </div>
            </div>
          </>
        );

      default:
        return null;
    }
  }

  function renderResult() {
    if (!result) return null;
    if (result.error) {
      return (
        <div className="card scale-in" style={{ borderColor: 'var(--error)' }}>
          <h2 style={{ color: 'var(--error)', fontSize: 16 }}>Erro na Execucao</h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: 8 }}>{result.error}</p>
        </div>
      );
    }

    const fields = [
      { key: 'titulo', label: 'Titulo' },
      { key: 'title', label: 'Titulo' },
      { key: 'descricao', label: 'Descricao' },
      { key: 'description', label: 'Descricao' },
      { key: 'hashtags', label: 'Hashtags' },
      { key: 'keywords', label: 'Keywords' },
      { key: 'script', label: 'Roteiro' },
      { key: 'roteiro', label: 'Roteiro' },
      { key: 'script_tiktok', label: 'Script TikTok' },
      { key: 'pricing', label: 'Estrategia de Preco' },
      { key: 'estrategia_preco', label: 'Estrategia de Preco' },
      { key: 'promocoes', label: 'Promocoes' },
      { key: 'email_content', label: 'Email' },
      { key: 'messages', label: 'Mensagens' },
      { key: 'message_template', label: 'Template Mensagem' },
      { key: 'guide', label: 'Guia' },
      { key: 'guia_visual', label: 'Guia Visual' },
      { key: 'estrategia_postagem', label: 'Estrategia de Postagem' },
      { key: 'testes', label: 'Testes A/B' },
      { key: 'testes_ab', label: 'Testes A/B' },
      { key: 'tendencias', label: 'Tendencias' },
      { key: 'keywords_trending', label: 'Keywords Trending' },
      { key: 'analise', label: 'Analise ROI' },
      { key: 'recomendacoes', label: 'Recomendacoes' },
      { key: 'orcamento', label: 'Alocacao de Orcamento' },
      { key: 'concorrentes', label: 'Concorrentes Analisados' },
      { key: 'analise_concorrentes', label: 'Analise Concorrentes' },
      { key: 'calendario', label: 'Calendario' },
      { key: 'campanhas', label: 'Campanhas' },
      { key: 'nota_geral', label: 'Nota Geral', isScore: true },
      { key: 'detalhes', label: 'Detalhamento' },
      { key: 'checklist', label: 'Checklist' },
      { key: 'melhorias', label: 'Melhorias Sugeridas' },
      { key: 'nicho_detectado', label: 'Nicho Detectado' },
      { key: 'modo', label: 'Modo de Execucao' },
      { key: 'tempo_execucao', label: 'Tempo de Execucao' },
      { key: 'analise_completa', label: 'Analise Completa' },
    ];

    return (
      <div className="card scale-in">
        <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>
          Resultado: {ALL_AGENTS.find(a => a.id === selectedAgent)?.name}
        </h2>

        {result.plataforma && (
          <span className="badge badge-active" style={{ marginBottom: 16, display: 'inline-block' }}>
            {result.plataforma}
          </span>
        )}

        {result.nota_geral && (
          <div style={{ textAlign: 'center', margin: '16px 0 24px' }}>
            <div style={{
              width: 100, height: 100, borderRadius: '50%', margin: '0 auto 12px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: `radial-gradient(circle, var(--accent)22, transparent)`,
              border: `3px solid var(--accent)`,
              boxShadow: `0 0 30px var(--accent-glow)`,
            }}>
              <span style={{ fontSize: 36, fontWeight: 900, color: 'var(--accent)' }}>{result.nota_geral}</span>
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Nota Geral</div>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {fields.map(({ key, label }) => {
            if (!result[key]) return null;
            let value = result[key];
            if (typeof value === 'object') value = JSON.stringify(value, null, 2);
            return (
              <div key={key} className="result-block">
                <div className="result-label">{label}</div>
                <div>{value}</div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in">
      {/* Page Header */}
      <div className="page-header">
        <h1>Workspace</h1>
        <p className="subtitle">Selecione um agente e preencha os dados para gerar anuncios inteligentes</p>
      </div>

      <div className="page-body">
        {/* Tabs */}
        <div className="tabs" style={{ marginBottom: 24 }}>
          <div className={`tab ${activeTab === 'agentes' ? 'active' : ''}`} onClick={() => setActiveTab('agentes')}>Agentes</div>
          <div className={`tab ${activeTab === 'formulario' ? 'active' : ''}`} onClick={() => setActiveTab('formulario')}>Formulario</div>
          <div className={`tab ${activeTab === 'resultado' ? 'active' : ''}`} onClick={() => setActiveTab('resultado')}>Resultado</div>
        </div>

        {/* Agents Tab */}
        {activeTab === 'agentes' && (
          <div className="fade-in">
            {AGENT_CATEGORIES.map(category => (
              <div key={category.id} className="agent-category">
                <div className="agent-category-label">
                  <span className="icon">{category.icon}</span>
                  {category.label}
                </div>
                <div className="agent-cards">
                  {category.agents.map(agent => (
                    <div
                      key={agent.id}
                      className={`agent-card ${selectedAgent === agent.id ? 'selected' : ''} ${agent.featured ? 'featured' : ''}`}
                      onClick={() => {
                        handleAgentSelect(agent.id);
                        setActiveTab('formulario');
                      }}
                    >
                      {agent.featured && <span className="featured-badge">Recomendado</span>}
                      <div className="agent-card-header">
                        <span className="agent-icon">{agent.icon}</span>
                        <span className="agent-name">{agent.name}</span>
                      </div>
                      <p className="agent-desc">{agent.desc}</p>
                      {agent.featured && (
                        <span className="badge" style={{ background: 'var(--accent)', color: '#0a1a08', marginTop: 10 }}>13 Agentes</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Form Tab */}
        {activeTab === 'formulario' && selectedAgent && (
          <div className="fade-in grid-2">
            <div className="card">
              <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 18, display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 22 }}>{ALL_AGENTS.find(a => a.id === selectedAgent)?.icon}</span>
                {ALL_AGENTS.find(a => a.id === selectedAgent)?.name}
              </h2>
              <form onSubmit={handleSubmit}>
                {renderFields()}
                <div className="form-footer">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={running || (selectedAgent !== 'adscorer' && !input.produto)}
                  >
                    {running ? 'Executando...' : `Executar ${ALL_AGENTS.find(a => a.id === selectedAgent)?.name}`}
                  </button>
                  <button type="button" className="btn btn-outline" onClick={() => {
                    setSelectedAgent(null);
                    setResult(null);
                    setLogs([]);
                    setActiveTab('agentes');
                  }}>
                    Voltar
                  </button>
                </div>
              </form>
            </div>

            <div>
              {/* Logs */}
              {logs.length > 0 && (
                <div className="card">
                  <h2 style={{ fontSize: 14, fontWeight: 700, color: 'var(--accent)', marginBottom: 12 }}>Log de Execucao</h2>
                  <div className="log-panel">
                    {logs.map((log, i) => (
                      <div key={i} className="log-line">{log}</div>
                    ))}
                    <div ref={logsEndRef} />
                  </div>
                </div>
              )}

              {/* Running status */}
              {running && (
                <div className="card" style={{ marginTop: 16, borderColor: 'var(--accent)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2, margin: 0 }} />
                    <span style={{ fontSize: 13, color: 'var(--accent)', fontWeight: 600 }}>Agente em execucao...</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Empty state for form tab */}
        {activeTab === 'formulario' && !selectedAgent && (
          <div className="empty-state fade-in">
            <div className="icon">⚡</div>
            <h3>Nenhum agente selecionado</h3>
            <p>Va para a aba Agentes e escolha uma ferramenta.</p>
            <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={() => setActiveTab('agentes')}>Escolher Agente</button>
          </div>
        )}

        {/* Result Tab */}
        {activeTab === 'resultado' && renderResult()}

        {activeTab === 'resultado' && !result && (
          <div className="empty-state fade-in">
            <div className="icon">📋</div>
            <h3>Nenhum resultado ainda</h3>
            <p>Execute um agente para ver os resultados aqui.</p>
          </div>
        )}
      </div>
    </div>
  );
}

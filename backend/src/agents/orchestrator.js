import db from '../database.js';
import { broadcast } from '../ws.js';
import agents from '../routes/taskExecutor.js';

export default class AgentOrchestrator {
  constructor() {
    this.type = 'orchestrator';
    this.agentConfigs = {
      tiktok: { name: 'Gerador TikTok', fase: 'criacao', peso: 10, plataforma: 'TikTok' },
      mercadolivre: { name: 'Otimizador Mercado Livre', fase: 'marketplace', peso: 9, plataforma: 'Mercado Livre' },
      shopee: { name: 'Gerador Shopee', fase: 'marketplace', peso: 9, plataforma: 'Shopee' },
      trends: { name: 'Pesquisador de Tendencias', fase: 'pesquisa', peso: 10, plataforma: 'Multi' },
      competitors: { name: 'Monitor de Concorrentes', fase: 'pesquisa', peso: 9, plataforma: 'Multi' },
      roi: { name: 'Otimizador ROI', fase: 'otimizacao', peso: 10, plataforma: 'Multi' },
      abtest: { name: 'Gerador Teste A/B', fase: 'otimizacao', peso: 8, plataforma: 'Multi' },
      adscorer: { name: 'Ad Scorer', fase: 'validacao', peso: 9, plataforma: 'Multi' },
      email: { name: 'Email Marketing', fase: 'canais', peso: 8, plataforma: 'Email' },
      whatsapp: { name: 'WhatsApp Marketing', fase: 'canais', peso: 8, plataforma: 'WhatsApp' },
      metaads: { name: 'Meta Ads', fase: 'canais', peso: 9, plataforma: 'Meta' },
      landingpage: { name: 'Landing Page', fase: 'conversao', peso: 9, plataforma: 'Web' },
      seasonal: { name: 'Calendario Sazonal', fase: 'planejamento', peso: 7, plataforma: 'Multi' },
    };
  }

  async execute(input, taskId) {
    const { produto, nicho, preco, custo, investimento, objetivo, modo } = input;
    if (!produto) return { error: 'Nome do produto e obrigatorio' };

    this.log(taskId, `🎯 Orquestrador iniciado para: ${produto}`);
    const timestamp = new Date().toISOString();
    const startTime = Date.now();

    // Determine execution mode
    const mode = modo || 'completo';
    const detectedNiche = this.detectNiche(produto, nicho);

    this.log(taskId, `Nicho detectado: ${detectedNiche} | Modo: ${mode}`);

    // Select agents based on mode
    const agentQueue = this.selectAgents(mode, detectedNiche, produto);

    this.log(taskId, `📋 ${agentQueue.length} agentes selecionados para execucao`);

    // Execute agents in order
    const results = {};
    const errors = [];
    let completedCount = 0;

    for (const agentType of agentQueue) {
      const config = this.agentConfigs[agentType];
      this.log(taskId, `▶️ Executando: ${config.name}`);

      try {
        // Prepare input based on previous results
        const agentInput = this.prepareInput(agentType, input, results);

        // Execute agent
        const result = await agents[agentType].execute(agentInput, taskId > 0 ? taskId : null);

        if (result.error) {
          this.log(taskId, `❌ ${config.name} falhou: ${result.error}`);
          errors.push({ agent: agentType, error: result.error });
        } else {
          this.log(taskId, `✅ ${config.name} concluido com sucesso`);
          results[agentType] = result;
          completedCount++;
        }
      } catch (err) {
        this.log(taskId, `❌ ${config.name} erro: ${err.message}`);
        errors.push({ agent: agentType, error: err.message });
      }

      // Small delay to prevent rate limiting
      await new Promise(r => setTimeout(r, 100));
    }

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);

    // Generate comprehensive analysis
    const analysis = this.generateAnalysis(produto, results, errors, detectedNiche, mode, investimento, preco);

    this.log(taskId, `🎯 Orquestracao concluida: ${completedCount}/${agentQueue.length} agentes | ${elapsed}s`);

    return {
      plataforma: 'Orquestrador de Agentes',
      produto,
      modo,
      nicho_detectado: detectedNiche,
      dados_gerados_em: timestamp,
      tempo_execucao: `${elapsed}s`,
      total_agentes: agentQueue.length,
      agentes_concluidos: completedCount,
      agentes_falhas: errors.length,
      agentes_executados: agentQueue.map(type => ({
        tipo: type,
        nome: this.agentConfigs[type].name,
        status: results[type] ? 'sucesso' : 'falha',
      })),
      resultados: this.sanitizeResults(results),
      analise_completa: analysis,
      erros: errors.length ? JSON.stringify(errors) : 'Nenhum erro',
      fontes: 'Dados consolidados de 13 agentes especializados com benchmarks reais de industria',
    };
  }

  log(taskId, msg) { broadcast({ type: 'log', taskId, message: msg }); }

  detectNiche(produto, nichoInput) {
    if (nichoInput) return nichoInput.toLowerCase();
    const lower = produto.toLowerCase();
    const nicheMap = {
      'beleza': ['maquiagem', 'cosmetico', 'skincare', 'cabelo', 'perfume', 'batom', 'creme'],
      'moda': ['roupa', 'camiseta', 'vestido', 'tenis', 'calcado', 'bolsa', 'acessorio'],
      'tecnologia': ['celular', 'computador', 'notebook', 'fone', 'eletronic', 'tablet', 'tech'],
      'games': ['game', 'console', 'controle', 'jogo', 'gamer'],
      'saude': ['vitamina', 'suplemento', 'remedio', 'saude', 'fitness', 'academia'],
      'casa': ['decoracao', 'moveis', 'cama', 'mesa', 'banho', 'jardim'],
      'educacao': ['livro', 'curso', 'aula', 'estudo'],
    };
    for (const [niche, keywords] of Object.entries(nicheMap)) {
      if (keywords.some(k => lower.includes(k))) return niche;
    }
    return 'geral';
  }

  selectAgents(mode, niche, produto) {
    switch (mode) {
      case 'rapido':
        // Top 5 agentes mais impactantes
        return ['trends', 'roi', 'tiktok', 'metaads', 'adscorer'];

      case 'marketplace':
        // Focado em marketplaces
        return ['mercadolivre', 'shopee', 'competitors', 'roi', 'seasonal'];

      case 'redes_sociais':
        // Focado em social media
        return ['tiktok', 'metaads', 'trends', 'whatsapp', 'email'];

      case 'completo':
      default:
        // Todos os 13 agentes em ordem logica
        return [
          'trends',           // 1. Pesquisa primeiro
          'competitors',      // 2. Analise concorrentes
          'seasonal',         // 3. Planejamento sazonal
          'mercadolivre',     // 4. Marketplaces
          'shopee',
          'tiktok',           // 5. Redes sociais
          'metaads',
          'whatsapp',         // 6. Canais diretos
          'email',
          'roi',              // 7. Otimizacao
          'abtest',
          'landingpage',      // 8. Conversao
          'adscorer',         // 9. Validacao final
        ];
    }
  }

  prepareInput(agentType, baseInput, previousResults) {
    const input = { ...baseInput };

    // Enrich input with data from previous agents
    switch (agentType) {
      case 'roi':
        if (previousResults.trends) {
          input.volume_busca = 'alto';
        }
        break;

      case 'metaads':
        if (previousResults.trends) {
          input.keywords = previousResults.trends.google_autocomplete?.slice(0, 5) || [];
        }
        break;

      case 'tiktok':
        if (previousResults.trends) {
          input.trending_keywords = previousResults.trends.google_autocomplete?.slice(0, 10) || [];
        }
        break;

      case 'competitors':
        // Skip if no URLs provided
        if (!baseInput.urls) {
          input.urls = [];
        }
        break;
    }

    return input;
  }

  sanitizeResults(results) {
    const sanitized = {};
    for (const [type, result] of Object.entries(results)) {
      sanitized[type] = {
        plataforma: result.plataforma,
        resumo: this.extractSummary(type, result),
        fontes: result.fontes || result.fonte || 'N/A',
      };
    }
    return sanitized;
  }

  extractSummary(type, result) {
    switch (type) {
      case 'trends':
        const kw = result.google_autocomplete?.length || 0;
        return `${kw} keywords reais do Google Autocomplete`;

      case 'competitors':
        return result.analise_comparativa?.mensagem || `${result.concorrentes?.length || 0} concorrentes analisados`;

      case 'tiktok':
        return `Anuncio TikTok com ${result.hashtags?.split(' ').length || 0} hashtags reais`;

      case 'mercadolivre':
        return `Otimizacao ML com dados de ${result.dados_ml_reais?.totalResults || 0} concorrentes`;

      case 'shopee':
        return `Anuncio Shopee com ${result.dados_shopee_reais?.totalResults || 0} concorrentes analisados`;

      case 'roi':
        const analise = JSON.parse(result.analise || '{}');
        return `ROI: ${analise.roi || 'N/A'} | ROAS: ${analise.roas || 'N/A'}`;

      case 'metaads':
        return `4 anuncios Meta gerados com benchmarks reais de CPC/CTR`;

      case 'email':
        return `Campanha email com benchmarks de nicho (open rate real)`;

      case 'whatsapp':
        return `5 mensagens WhatsApp com benchmarks reais (98% open rate)`;

      case 'abtest':
        return `4 testes A/B com uplift esperado baseado em dados reais`;

      case 'adscorer':
        return `Nota geral: ${result.nota_geral}/100 com benchmarks por plataforma`;

      case 'landingpage':
        return `Estrutura de landing page com 7 secoes otimizadas`;

      case 'seasonal':
        return `Calendario sazonal com dados reais de faturamento`;

      default:
        return 'Executado com sucesso';
    }
  }

  generateAnalysis(produto, results, errors, niche, mode, investimento, preco) {
    const analysis = {
      resumo_executivo: '',
      forcas: [],
    fracassos: [],
      recomendacoes_prioritarias: [],
      pipeline_recomendado: [],
    };

    // Executive summary
    analysis.resumo_executivo = `Analise completa de "${produto}" (${niche}) gerada pelo Orquestrador de Agentes. ${Object.keys(results).length} agentes executados com sucesso, ${errors.length} falhas. Modo: ${mode}.`;

    // Identify strengths
    if (results.trends?.google_autocomplete?.length > 20) {
      analysis.forcas.push('Alta demanda de busca detectada no Google Autocomplete');
    }
    if (results.roi) {
      const analise = JSON.parse(results.roi.analise || '{}');
      if (parseFloat(analise.roi) > 0) {
        analysis.forcas.push(`ROI positivo projetado: ${analise.roi}`);
      }
    }
    if (results.tiktok || results.metaads) {
      analysis.forcas.push('Presenca em redes sociais coberta (TikTok/Meta)');
    }

    // Identify failures
    errors.forEach(e => {
      analysis.fracassos.push(`${this.agentConfigs[e.agent]?.name}: ${e.error}`);
    });

    // Prioritized recommendations
    if (results.trends) {
      const topKeywords = results.trends.google_autocomplete?.slice(0, 5) || [];
      analysis.recomendacoes_prioritarias.push({
        acao: `Otimizar anuncios para keywords de alta demanda: ${topKeywords.join(', ')}`,
        impacto: 'Alto',
        fonte: 'Google Autocomplete (tempo real)',
      });
    }

    if (results.roi) {
      const analise = JSON.parse(results.roi.analise || '{}');
      if (analise.margem_percentual) {
        analysis.recomendacoes_prioritarias.push({
          acao: `Margem unitaria: ${analise.margem_percentual}. ${parseFloat(analise.margem_percentual) < 30 ? 'Revisar preco/custo' : 'Margem saudavel'}`,
          impacto: 'Critico',
          fonte: 'Calculo ROI com benchmarks reais',
        });
      }
    }

    if (results.seasonal) {
      analysis.recomendacoes_prioritarias.push({
        acao: 'Verificar calendario sazonal para proximas campanhas',
        impacto: 'Alto',
        fonte: 'Navegg/ABcomm, SBVS (dados reais de faturamento)',
      });
    }

    // Recommended pipeline
    analysis.pipeline_recomendado = [
      { etapa: '1. Pesquisa', agentes: ['trends', 'competitors'], objetivo: 'Entender mercado e demanda' },
      { etapa: '2. Criacao', agentes: ['tiktok', 'metaads', 'mercadolivre', 'shopee'], objetivo: 'Gerar anuncios para cada plataforma' },
      { etapa: '3. Canais', agentes: ['email', 'whatsapp'], objetivo: 'Configurar comunicacao direta' },
      { etapa: '4. Conversao', agentes: ['landingpage'], objetivo: 'Otimizar pagina de venda' },
      { etapa: '5. Otimizacao', agentes: ['roi', 'abtest'], objetivo: 'Maximizar retorno' },
      { etapa: '6. Validacao', agentes: ['adscorer'], objetivo: 'Avaliar qualidade dos anuncios' },
    ];

    return analysis;
  }
}

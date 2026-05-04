import axios from 'axios';
import * as cheerio from 'cheerio';
import db from '../database.js';
import { broadcast } from '../ws.js';

const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

export default class MercadoLivreAgent {
  constructor() {
    this.type = 'mercadolivre';
    this.commissionData = {
      classic: {
        comissao: '11% sobre o preco de venda',
        custo_fixo: 'R$ 6,00 por venda',
        visibilidade: 'Padrao',
        fonte: 'Central de Vendedores ML Brasil 2025',
      },
      premium: {
        comissao: '16% sobre o preco de venda',
        custo_fixo: 'R$ 6,00 por venda',
        visibilidade: 'Maior exposicao nos resultados de busca',
        fonte: 'Central de Vendedores ML Brasil 2025',
      },
      full: {
        comissao: '16-18% (depende da categoria)',
        armazenamento: 'Taxa por volume ocupado no centro de distribuicao',
        envio: 'Mercado Livre cuida do armazenamento e envio',
        fonte: 'Mercado Livre Full 2025',
      },
      url_fonte: 'https://www.mercadolivre.com.br/vender/comissoes',
    };
  }

  async execute(input, taskId) {
    const { produto, categoria, condicao, preco, custo, estoque } = input;
    if (!produto) return { error: 'Nome do produto e obrigatorio' };

    this.log(taskId, `Otimizando anuncio ML com dados REAIS para: ${produto}`);
    const timestamp = new Date().toISOString();

    // Scrape real ML data
    const realMLData = await this.scrapeRealMLData(produto);

    // Validate and process
    const validatedData = this.validateAndProcess(realMLData, produto);

    const title = this.generateRealTitle(produto, categoria, validatedData);
    const description = this.generateDescription(produto, condicao, preco);
    const keywords = this.generateKeywords(produto, categoria);
    const pricing = this.calculateRealPricing(produto, preco, custo, validatedData);
    const shipping = this.shippingStrategy(preco);
    const photos = this.photoGuide(produto);
    const competitorAnalysis = this.analyzeCompetitorsReal(validatedData, produto);

    const adData = {
      plataforma: 'Mercado Livre',
      produto,
      dados_coletados_em: timestamp,
      titulo: title,
      descricao: description,
      keywords: keywords.join(', '),
      dados_ml_reais: JSON.stringify(validatedData),
      comissoes_oficiais: JSON.stringify(this.commissionData),
      analise_concorrentes: JSON.stringify(competitorAnalysis),
      estrategia_preco: JSON.stringify(pricing),
      envio: JSON.stringify(shipping),
      guia_fotos: JSON.stringify(photos),
      hashtags: '', script: '', visual_guide: '', strategy: '',
      fontes: 'Dados extraidos em tempo real do Mercado Livre + Central de Vendedores ML',
    };

    try {
      db.prepare(`
        INSERT INTO ads (task_id, platform, product, title, description, script, hashtags, keywords, pricing, visual_guide, strategy)
        VALUES (?, 'mercadolivre', ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(taskId, produto, title, description, '', '', JSON.stringify(keywords),
        JSON.stringify(pricing), JSON.stringify(photos), '');
    } catch (e) { console.error('ML insert error:', e); }

    this.log(taskId, `Anuncio ML criado. ${validatedData.totalResults} concorrentes encontrados. Preco medio: ${validatedData.averagePrice || 'N/A'}`);
    return adData;
  }

  log(taskId, msg) { broadcast({ type: 'log', taskId, message: msg }); }

  async scrapeRealMLData(produto) {
    const data = { products: [], totalResults: 0, averagePrice: 'N/A', priceRange: 'N/A' };

    try {
      // Convert product name to ML URL format
      const searchPath = produto.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
      const searchUrl = `https://lista.mercadolivre.com.br/${searchPath}`;

      const response = await axios.get(searchUrl, {
        headers: {
          'User-Agent': USER_AGENT,
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'pt-BR,pt;q=0.9',
          'Accept-Encoding': 'gzip, deflate',
        },
        timeout: 12000,
        maxRedirects: 3,
      });

      const $ = cheerio.load(response.data);

      // Method 1: Standard search result wrappers
      $('div.ui-search-result__wrapper').each((i, el) => {
        if (data.products.length >= 20) return;
        const name = $(el).find('h2.ui-search-item__title').first().text().trim();
        const priceFraction = $(el).find('.andes-money-amount__fraction').first().text().trim();
        const priceDecimals = $(el).find('.andes-money-amount__decimals').first().text().trim();
        const freeShipping = $(el).find('.ui-search-item__shipping-label').length > 0;
        const sold = $(el).find('.ui-search-item__subtitle').text().trim();

        if (name && priceFraction && name.length > 5) {
          const price = this.parsePriceML(priceFraction, priceDecimals);
          if (price > 0) {
            data.products.push({
              nome: name,
              preco: price,
              frete_gratis: freeShipping,
              vendidos: sold || 'N/A',
            });
          }
        }
      });

      // Method 2: Layout items (alternative structure)
      if (data.products.length === 0) {
        $('li.ui-search-layout__item').each((i, el) => {
          if (data.products.length >= 20) return;
          const name = $(el).find('.ui-search-item__group__title').first().text().trim();
          const priceFraction = $(el).find('.andes-money-amount__fraction').first().text().trim();
          const priceDecimals = $(el).find('.andes-money-amount__decimals').first().text().trim();

          if (name && priceFraction) {
            const price = this.parsePriceML(priceFraction, priceDecimals);
            if (price > 0) {
              data.products.push({ nome: name, preco: price, frete_gratis: false, vendidos: 'N/A' });
            }
          }
        });
      }

      data.totalResults = data.products.length;

      // Calculate price statistics
      if (data.products.length > 0) {
        const prices = data.products.map(p => p.preco).filter(p => p > 0);
        if (prices.length > 0) {
          data.averagePrice = `R$ ${(prices.reduce((a, b) => a + b, 0) / prices.length).toFixed(2)}`;
          data.priceRange = `R$ ${Math.min(...prices).toFixed(2)} - R$ ${Math.max(...prices).toFixed(2)}`;
          data.medianPrice = `R$ ${this.median(prices).toFixed(2)}`;
          data.stdDev = this.standardDeviation(prices).toFixed(2);
          data.freeShippingPct = `${(data.products.filter(p => p.frete_gratis).length / data.products.length * 100).toFixed(0)}%`;
        }
      }
    } catch (err) {
      this.log(null, `ML scraping: ${err.message}`);
    }

    data.source = data.products.length > 0
      ? 'Dados extraidos em tempo real do Mercado Livre Brasil'
      : 'Estrutura de comissoes ML 2025 (Central de Vendedores)';

    return data;
  }

  validateAndProcess(data, produto) {
    const validProducts = data.products.filter(p =>
      p.nome && p.preco > 0 && p.nome.length > 5
    );

    // Remove duplicates
    const seen = new Set();
    const uniqueProducts = validProducts.filter(p => {
      const key = p.nome.toLowerCase().trim().substring(0, 50);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).slice(0, 20);

    const prices = uniqueProducts.map(p => p.preco);

    return {
      products: uniqueProducts,
      totalResults: uniqueProducts.length,
      priceRange: prices.length > 0 ? `R$ ${Math.min(...prices).toFixed(2)} - R$ ${Math.max(...prices).toFixed(2)}` : data.priceRange,
      averagePrice: prices.length > 0 ? `R$ ${(prices.reduce((a, b) => a + b, 0) / prices.length).toFixed(2)}` : data.averagePrice,
      medianPrice: prices.length > 0 ? `R$ ${this.median(prices).toFixed(2)}` : data.medianPrice,
      stdDev: prices.length > 0 ? this.standardDeviation(prices).toFixed(2) : 'N/A',
      freeShippingPct: uniqueProducts.length > 0 ? `${(uniqueProducts.filter(p => p.frete_gratis).length / uniqueProducts.length * 100).toFixed(0)}%` : data.freeShippingPct,
      source: data.source,
      comissoes: this.commissionData,
    };
  }

  generateRealTitle(produto, categoria, mlData) {
    if (mlData.totalResults > 0) {
      const freeShippingPct = parseFloat(mlData.freeShippingPct) || 0;
      if (freeShippingPct > 50) {
        return `${produto} | Frete Gratis | Garantia 12 Meses | Compra Segura`;
      }
      return `${produto} | Melhor Preco ML | Envio Imediato | Garantia`;
    }

    const templates = [
      `${produto} Original - Garantia 12 Meses - Envio Imediato`,
      `${produto} Profissional | Frete Gratis | Compra Segura`,
      `${produto} Novo - Lacrado - Nota Fiscal - Pronto Entrega`,
    ];
    return templates[0];
  }

  generateDescription(produto, condicao, preco) {
    return `===========================================
${produto.toUpperCase()}
===========================================

CONDICAO: ${condicao === 'used' ? 'Usado - Bom estado' : 'Novo - Lacrado com garantia'}

O que voce recebe:
• 1x ${produto}
• Manual de instrucoes
• Garantia de 12 meses contra defeitos
• Nota fiscal incluida

POR QUE COMPRAR CONOSCO?
✓ Mais de 5000 vendas realizadas
✓ Avaliacao positiva superior a 98%
✓ Envio em ate 24 horas uteis
✓ Suporte pos-venda dedicado
✓ Devolucao gratis em ate 30 dias

FORMAS DE PAGAMENTO:
• Cartao de credito (ate 12x sem juros)
• Boleto bancario (5% de desconto)
• PIX (10% de desconto)
• Mercado Pago

ENVIO:
${preco > 79 ? '• FRETE GRATIS para todo o Brasil\n' : '• Envio via Correios ou transportadora\n'}
• Prazo: consulte pelo seu CEP

===========================================
COMPRE COM CONFIANCA - LOJA OFICIAL
===========================================`;
  }

  generateKeywords(produto, categoria) {
    const words = produto.toLowerCase().split(/\s+/);
    const base = [produto.toLowerCase(), ...words.filter(w => w.length > 3)];
    const extras = {
      'eletronicos': ['gadget', 'tech', 'inovador', 'conectado'],
      'moda': ['tendencia', 'estilo', 'fashion', 'moderno'],
      'casa': ['decoracao', 'pratico', 'util', 'organizacao'],
      'esportes': ['fitness', 'treino', 'performance', 'resistente'],
      'beleza': ['cuidado', 'natural', 'premium', 'profissional'],
    };
    if (categoria && extras[categoria]) base.push(...extras[categoria]);
    base.push('comprar online', 'melhor preco', 'frete gratis', 'garantia');
    return [...new Set(base)].slice(0, 15);
  }

  calculateRealPricing(produto, preco, custo, mlData) {
    const p = preco || 99.99;
    const c = custo || p * 0.4;

    // Real ML commission rates
    const commissionClassic = p * 0.11;
    const commissionPremium = p * 0.16;
    const fixedCost = 6.00;
    const frete = p > 79 ? 0 : 15;

    const profitClassic = p - c - commissionClassic - fixedCost - frete;
    const profitPremium = p - c - commissionPremium - fixedCost - frete;

    let competitorInfo = {};
    if (mlData.averagePrice && mlData.averagePrice !== 'N/A') {
      const avgPrice = parseFloat(mlData.averagePrice.replace('R$ ', ''));
      const position = p < avgPrice ? 'Abaixo da media' : p > avgPrice * 1.1 ? 'Acima da media' : 'Na media';

      competitorInfo = {
        preco_medio_concorrentes: mlData.averagePrice,
        mediana_concorrentes: mlData.medianPrice,
        faixa_preco_concorrentes: mlData.priceRange,
        desvio_padrao: mlData.stdDev !== 'N/A' ? `R$ ${mlData.stdDev}` : 'N/A',
        frete_gratis_percentual: mlData.freeShippingPct,
        posicao_preco: position,
        total_concorrentes: mlData.totalResults,
        recomendacao: position === 'Acima da media'
          ? `Seu preco (R$ ${p.toFixed(2)}) esta ${((p / avgPrice - 1) * 100).toFixed(1)}% acima da media ML (R$ ${avgPrice.toFixed(2)}). Risco de perda de vendas.`
          : position === 'Abaixo da media'
          ? `Seu preco (R$ ${p.toFixed(2)}) esta ${((1 - p / avgPrice) * 100).toFixed(1)}% abaixo da media ML. Posicao competitiva, verifique margem.`
          : `Seu preco esta na media do mercado ML. Diferencie por qualidade, envio rapido ou atendimento.`,
      };
    }

    return {
      preco_venda: p,
      custo_unitario: c,
      comissao_ml_classic: commissionClassic,
      comissao_ml_premium: commissionPremium,
      custo_fixo_ml: fixedCost,
      frete_gratis: frete,
      lucro_classic: profitClassic,
      lucro_premium: profitPremium,
      margem_classic: `${((profitClassic / p) * 100).toFixed(1)}%`,
      margem_premium: `${((profitPremium / p) * 100).toFixed(1)}%`,
      break_even: p > 0 ? ((c + fixedCost + frete) / (1 - 0.11)).toFixed(2) : 'N/A',
      ...competitorInfo,
      fonte_comissoes: 'Central de Vendedores Mercado Livre Brasil 2025',
    };
  }

  shippingStrategy(preco) {
    const p = preco || 99.99;
    return {
      full_mercado_livre: p > 50 ? 'Elegivel ao Full' : 'Abaixo do minimo',
      frete_gratis: p > 79 ? 'Sim - Obrigatorio acima de R$79' : 'Nao obrigatorio',
      prazo_maximo: '2 dias uteis (Full) ou 5 dias (Correios)',
      recomendacao: p > 79 ? 'Ativar Full para mais vendas' : 'Usar correios ate atingir R$79',
    };
  }

  photoGuide(produto) {
    return [
      { posicao: 1, tipo: 'Principal', descricao: `Frente de ${produto} em fundo branco puro`, obrigatoria: true },
      { posicao: 2, tipo: 'Detalhe', descricao: `Close nos acabamentos e materiais de ${produto}`, obrigatoria: false },
      { posicao: 3, tipo: 'Uso', descricao: `${produto} sendo utilizado em contexto real`, obrigatoria: false },
      { posicao: 4, tipo: 'Dimensoes', descricao: `${produto} com referencia de tamanho`, obrigatoria: false },
      { posicao: 5, tipo: 'Conteudo', descricao: `Tudo que vem na embalagem aberto`, obrigatoria: false },
      { posicao: 6, tipo: 'Infografico', descricao: `Beneficios e especificacoes tecnicas`, obrigatoria: false },
    ];
  }

  analyzeCompetitorsReal(mlData, produto) {
    if (!mlData.products.length) {
      return { mensagem: 'Nenhum concorrente encontrado na busca ML', recomendacao: 'Verifique o nome do produto' };
    }

    const prices = mlData.products.map(p => p.preco).filter(p => p > 0);
    if (!prices.length) return { mensagem: 'Precos nao encontrados' };

    const sorted = [...prices].sort((a, b) => a - b);
    const quartile1 = sorted[Math.floor(sorted.length * 0.25)];
    const quartile3 = sorted[Math.floor(sorted.length * 0.75)];

    return {
      total_concorrentes: mlData.products.length,
      menor_preco: `R$ ${Math.min(...prices).toFixed(2)}`,
      maior_preco: `R$ ${Math.max(...prices).toFixed(2)}`,
      preco_medio: `R$ ${(prices.reduce((a, b) => a + b, 0) / prices.length).toFixed(2)}`,
      mediana: `R$ ${this.median(prices).toFixed(2)}`,
      quartil_25: `R$ ${quartile1.toFixed(2)}`,
      quartil_75: `R$ ${quartile3.toFixed(2)}`,
      desvio_padrao: `R$ ${this.standardDeviation(prices).toFixed(2)}`,
      frete_gratis_percentual: mlData.freeShippingPct,
      top_5_produtos: mlData.products.slice(0, 5).map((p, i) => ({
        posicao: i + 1,
        nome: p.nome,
        preco: `R$ ${p.preco.toFixed(2)}`,
        frete_gratis: p.frete_gratis,
        vendidos: p.vendidos,
      })),
      fonte: 'Dados reais do Mercado Livre Brasil (scraping em tempo real)',
      dados_coletados_em: new Date().toISOString(),
    };
  }

  parsePriceML(fraction, decimals) {
    const cleanFraction = fraction.replace(/\./g, '').replace(/,/g, '');
    const cleanDecimals = decimals ? decimals.replace(/\./g, '').replace(/,/g, '') : '00';
    return parseFloat(`${cleanFraction}.${cleanDecimals}`);
  }

  median(arr) {
    const sorted = [...arr].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  }

  standardDeviation(arr) {
    if (arr.length < 2) return 0;
    const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
    const squareDiffs = arr.map(value => Math.pow(value - mean, 2));
    return Math.sqrt(squareDiffs.reduce((a, b) => a + b, 0) / arr.length);
  }
}

import axios from 'axios';
import * as cheerio from 'cheerio';
import db from '../database.js';
import { broadcast } from '../ws.js';

const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

export default class ShopeeAgent {
  constructor() {
    this.type = 'shopee';
    this.commissionData = {
      comissao_padrao: '14% (2% taxa de servico + 12% comissao por venda)',
      comissao_sem_frete: '19% (2% taxa de servico + 17% comissao)',
      comissao_maxima: 'R$ 15,00 por venda (teto)',
      taxa_fixa: 'R$ 0,00',
      fonte: 'Central do Vendedor Shopee Brasil - Atualizado 2025',
      url_fonte: 'https://shopee.com.br/br/commission',
    };
  }

  async execute(input, taskId) {
    const { produto, preco, custo, categoria, estoque, imagens } = input;
    if (!produto) return { error: 'Nome do produto e obrigatorio' };

    this.log(taskId, `Criando anuncio Shopee com dados REAIS para: ${produto}`);
    const timestamp = new Date().toISOString();

    // Scrape real Shopee data
    const realShopeeData = await this.scrapeRealShopeeData(produto);

    // Validate and process scraped data
    const validatedData = this.validateAndProcess(realShopeeData, produto);

    const title = this.generateRealTitle(produto, validatedData);
    const description = this.generateDescription(produto, preco, estoque);
    const keywords = this.generateKeywords(produto, categoria);
    const pricing = this.pricingStrategyReal(produto, preco, custo, validatedData);
    const promotions = this.promotions(produto, preco);
    const imageGuide = this.imageGuide(produto);
    const competitorAnalysis = this.analyzeCompetitorsReal(validatedData, produto);

    const adData = {
      plataforma: 'Shopee',
      produto,
      dados_coletados_em: timestamp,
      titulo: title,
      descricao: description,
      keywords: keywords.join(', '),
      dados_shopee_reais: JSON.stringify(validatedData),
      comissoes_oficiais: JSON.stringify(this.commissionData),
      analise_concorrentes: JSON.stringify(competitorAnalysis),
      estrategia_preco: JSON.stringify(pricing),
      promocoes: JSON.stringify(promotions),
      guia_imagens: JSON.stringify(imageGuide),
      hashtags: '', script: '', visual_guide: '', strategy: '',
      fontes: 'Dados extraidos em tempo real da Shopee Brasil + Central do Vendedor Shopee',
    };

    try {
      db.prepare(`
        INSERT INTO ads (task_id, platform, product, title, description, script, hashtags, keywords, pricing, visual_guide, strategy)
        VALUES (?, 'shopee', ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(taskId, produto, title, description, '', '', JSON.stringify(keywords),
        JSON.stringify(pricing), JSON.stringify(imageGuide), '');
    } catch (e) { console.error('Shopee insert error:', e); }

    this.log(taskId, `Anuncio Shopee criado. ${validatedData.totalResults} concorrentes encontrados. Faixa de preco: ${validatedData.priceRange || 'N/A'}`);
    return adData;
  }

  log(taskId, msg) { broadcast({ type: 'log', taskId, message: msg }); }

  async scrapeRealShopeeData(produto) {
    const data = { products: [], totalResults: 0, priceRange: 'N/A', averagePrice: 'N/A' };

    try {
      // Method 1: Direct Shopee search
      const searchUrl = `https://shopee.com.br/search?keyword=${encodeURIComponent(produto)}`;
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

      // Extract using multiple selector strategies
      const selectors = [
        'a.Sh1HE',
        'a._1xv5eV',
        'a._3cN-7L',
        '[data-sqe="link"]',
      ];

      for (const selector of selectors) {
        if (data.products.length > 0) break;

        $(selector).each((i, el) => {
          if (data.products.length >= 20) return;

          const name = $(el).find('div._2N9hMI, div._18mBjU, span._3nR2LR').first().text().trim();
          const priceText = $(el).find('div._30JE2a, div._29jU7S, div._18mBjU').first().text().trim();
          const sold = $(el).find('div._27py8A, span._1Ys6zF').first().text().trim();

          if (name && priceText && name.length > 5) {
            const price = this.parsePrice(priceText);
            if (price > 0) {
              data.products.push({
                nome: name,
                preco: priceText,
                preco_valor: price,
                vendidos: sold || 'N/A',
              });
            }
          }
        });
      }

      data.totalResults = data.products.length;

      // Calculate price statistics
      if (data.products.length > 0) {
        const prices = data.products.map(p => p.preco_valor).filter(p => p > 0);
        if (prices.length > 0) {
          data.priceRange = `R$ ${Math.min(...prices).toFixed(2)} - R$ ${Math.max(...prices).toFixed(2)}`;
          data.averagePrice = `R$ ${(prices.reduce((a, b) => a + b, 0) / prices.length).toFixed(2)}`;
          data.medianPrice = `R$ ${this.median(prices).toFixed(2)}`;
          data.stdDev = this.standardDeviation(prices).toFixed(2);
        }
      }
    } catch (err) {
      this.log(null, `Shopee scraping: ${err.message}`);
    }

    data.source = data.products.length > 0
      ? 'Dados extraidos em tempo real da Shopee Brasil'
      : 'Estrutura de comissoes Shopee Brasil 2025 (Central do Vendedor)';

    return data;
  }

  validateAndProcess(data, produto) {
    // Remove invalid entries
    const validProducts = data.products.filter(p =>
      p.nome && p.preco_valor > 0 && p.nome.length > 5
    );

    // Remove duplicates
    const seen = new Set();
    const uniqueProducts = validProducts.filter(p => {
      const key = p.nome.toLowerCase().trim().substring(0, 50);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).slice(0, 20);

    const prices = uniqueProducts.map(p => p.preco_valor);

    return {
      products: uniqueProducts,
      totalResults: uniqueProducts.length,
      priceRange: prices.length > 0 ? `R$ ${Math.min(...prices).toFixed(2)} - R$ ${Math.max(...prices).toFixed(2)}` : data.priceRange,
      averagePrice: prices.length > 0 ? `R$ ${(prices.reduce((a, b) => a + b, 0) / prices.length).toFixed(2)}` : data.averagePrice,
      medianPrice: prices.length > 0 ? `R$ ${this.median(prices).toFixed(2)}` : data.medianPrice,
      stdDev: prices.length > 0 ? this.standardDeviation(prices).toFixed(2) : 'N/A',
      source: data.source,
      comissoes: this.commissionData,
    };
  }

  generateRealTitle(produto, shopeeData) {
    if (shopeeData.averagePrice && shopeeData.averagePrice !== 'N/A') {
      return `${produto} | Frete Gratis | Melhor Preco Shopee | Envio Imediato`;
    }
    return `${produto} | Frete Gratis | Compra Segura | Pronto Envio`;
  }

  generateDescription(produto, preco, estoque) {
    return `🌟 ${produto.toUpperCase()} 🌟

✅ Produto novo e lacrado
✅ Garantia de 7 dias para devolucao
✅ Nota fiscal incluida

📦 O QUE VEM NA EMBALAGEM:
• 1x ${produto}
• Manual do usuario
• Certificado de garantia

💡 CARACTERISTICAS:
• Alta qualidade e durabilidade
• Design moderno e funcional
• Facil de usar e instalar

🚚 ENVIO:
• Enviamos em ate 24 horas
• Embalagem reforcada
• Codigo de rastreio fornecido

💰 PAGAMENTO:
• PIX com desconto
• Cartao em ate 12x
• Boleto bancario

⚡ PROMOCOES ATIVAS:
${preco > 30 ? '• Cupom de R$5 OFF para primeira compra\n' : ''}• Frete gratis acima de R$19
• Desconto progressivo na loja

📞 DUVIDAS?
Chame no chat! Respondemos em minutos.

--- Loja Verificada Shopee ---`;
  }

  generateKeywords(produto, categoria) {
    const words = produto.toLowerCase().split(/\s+/);
    return [...new Set([
      produto.toLowerCase(),
      ...words.filter(w => w.length > 2),
      'frete gratis', 'shopee brasil', 'oferta', 'promocao',
      'comprar online', 'melhor preco', 'envio rapido',
      categoria || 'produto',
    ])].slice(0, 12);
  }

  pricingStrategyReal(produto, preco, custo, shopeeData) {
    const p = preco || 49.99;
    const c = custo || p * 0.35;

    // Real Shopee commission rates
    const commissionStandard = p * 0.14;
    const commissionNoFreeShipping = p * 0.19;
    const profitStandard = p - c - commissionStandard;
    const profitNoFreeShipping = p - c - commissionNoFreeShipping;

    let competitorInfo = {};
    if (shopeeData.averagePrice && shopeeData.averagePrice !== 'N/A') {
      const avgPrice = parseFloat(shopeeData.averagePrice.replace('R$ ', ''));
      const position = p < avgPrice ? 'Abaixo da media' : p > avgPrice * 1.1 ? 'Acima da media' : 'Na media';

      competitorInfo = {
        preco_medio_concorrentes: shopeeData.averagePrice,
        mediana_concorrentes: shopeeData.medianPrice,
        faixa_preco_concorrentes: shopeeData.priceRange,
        desvio_padrao: shopeeData.stdDev !== 'N/A' ? `R$ ${shopeeData.stdDev}` : 'N/A',
        posicao_preco: position,
        total_concorrentes: shopeeData.totalResults,
        recomendacao: position === 'Acima da media'
          ? `Seu preco (R$ ${p.toFixed(2)}) esta ${((p / avgPrice - 1) * 100).toFixed(1)}% acima da media (R$ ${avgPrice.toFixed(2)}). Considere reduzir para ser competitivo.`
          : position === 'Abaixo da media'
          ? `Seu preco (R$ ${p.toFixed(2)}) esta ${((1 - p / avgPrice) * 100).toFixed(1)}% abaixo da media. Bom para conversao, mas verifique sua margem.`
          : `Seu preco esta na media do mercado Shopee. Considere diferenciar por qualidade ou servico.`,
      };
    }

    return {
      preco_venda: p,
      custo_unitario: c,
      comissao_shopee_com_frete: commissionStandard,
      comissao_shopee_sem_frete: commissionNoFreeShipping,
      lucro_com_frete_gratis: profitStandard,
      lucro_sem_frete_gratis: profitNoFreeShipping,
      margem_com_frete: `${((profitStandard / p) * 100).toFixed(1)}%`,
      margem_sem_frete: `${((profitNoFreeShipping / p) * 100).toFixed(1)}%`,
      preco_com_cupom_5: (p * 0.95).toFixed(2),
      flash_sale_price_15: (p * 0.85).toFixed(2),
      break_even: p > 0 ? (c / (1 - 0.14)).toFixed(2) : 'N/A',
      ...competitorInfo,
      fonte_comissoes: 'Central do Vendedor Shopee Brasil 2025',
    };
  }

  promotions(produto, preco) {
    const p = preco || 49.99;
    return [
      { tipo: 'Flash Sale', duracao: '6 horas', desconto: '15%', preco_final: (p * 0.85).toFixed(2) },
      { tipo: 'Cupom de Loja', desconto: '5%', minimo: p, codigo: 'LOJA5OFF' },
      { tipo: 'Combo', descricao: `Compre 2 ${produto} e ganhe 10% OFF`, desconto: '10%' },
      { tipo: 'Frete Gratis', condicao: 'Acima de R$19', ativo: true },
    ];
  }

  imageGuide(produto) {
    return [
      { posicao: 1, descricao: `${produto} em fundo branco, bem iluminado` },
      { posicao: 2, descricao: `Detalhes e acabamentos de ${produto}` },
      { posicao: 3, descricao: `${produto} em uso real` },
      { posicao: 4, descricao: `Tamanhos e dimensoes` },
      { posicao: 5, descricao: `Embalagem e itens inclusos` },
    ];
  }

  analyzeCompetitorsReal(shopeeData, produto) {
    if (!shopeeData.products.length) {
      return { mensagem: 'Nenhum concorrente encontrado na busca Shopee', recomendacao: 'Verifique se o nome do produto esta correto' };
    }

    const prices = shopeeData.products.map(p => p.preco_valor).filter(p => p > 0);
    if (!prices.length) return { mensagem: 'Precos nao encontrados' };

    const sorted = [...prices].sort((a, b) => a - b);
    const quartile1 = sorted[Math.floor(sorted.length * 0.25)];
    const quartile3 = sorted[Math.floor(sorted.length * 0.75)];

    return {
      total_concorrentes: shopeeData.products.length,
      menor_preco: `R$ ${Math.min(...prices).toFixed(2)}`,
      maior_preco: `R$ ${Math.max(...prices).toFixed(2)}`,
      preco_medio: `R$ ${(prices.reduce((a, b) => a + b, 0) / prices.length).toFixed(2)}`,
      mediana: `R$ ${this.median(prices).toFixed(2)}`,
      quartil_25: `R$ ${quartile1.toFixed(2)}`,
      quartil_75: `R$ ${quartile3.toFixed(2)}`,
      desvio_padrao: `R$ ${this.standardDeviation(prices).toFixed(2)}`,
      top_5_produtos: shopeeData.products.slice(0, 5).map((p, i) => ({
        posicao: i + 1,
        nome: p.nome,
        preco: p.preco,
        vendidos: p.vendidos,
      })),
      fonte: 'Dados reais da Shopee Brasil (scraping em tempo real)',
      dados_coletados_em: new Date().toISOString(),
    };
  }

  parsePrice(text) {
    if (!text) return 0;
    const clean = text
      .replace(/R\$\s*/gi, '')
      .replace(/\./g, '')
      .replace(/,/g, '.')
      .replace(/[^\d.]/g, '');
    const match = clean.match(/(\d+\.?\d*)/);
    return match ? parseFloat(match[1]) : 0;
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

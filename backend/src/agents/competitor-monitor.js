import axios from 'axios';
import * as cheerio from 'cheerio';
import db from '../database.js';
import { broadcast } from '../ws.js';

const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

export default class CompetitorMonitor {
  constructor() {
    this.type = 'competitors';
    this.platformConfigs = {
      'Mercado Livre': {
        commission: 0.11,
        commission_premium: 0.16,
        fixed_fee: 6.00,
        free_shipping_min: 79.00,
        full_eligible_min: 50.00,
        fonte: 'Central de Vendedores ML Brasil 2025',
      },
      'Shopee': {
        commission: 0.14,
        commission_no_free_shipping: 0.19,
        fixed_fee: 0.00,
        free_shipping_min: 19.00,
        fonte: 'Central do Vendedor Shopee Brasil 2025',
      },
      'Amazon': {
        commission: 0.15,
        fixed_fee: 2.00,
        fba_available: true,
        fonte: 'Amazon Seller Central Brasil 2025',
      },
    };
  }

  async execute(input, taskId) {
    const { urls, produto, nicho } = input;
    if (!urls || !urls.length) return { error: 'URLs dos concorrentes sao obrigatorias' };

    this.log(taskId, `Iniciando scraping de ${urls.length} concorrente(s) para: ${produto || 'produtos gerais'}`);

    const results = [];
    let successCount = 0;
    let failCount = 0;
    const timestamp = new Date().toISOString();

    for (const url of urls) {
      try {
        this.log(taskId, `Analisando: ${url}`);
        const data = await this.scrapeCompetitor(url, produto, nicho);

        // Validate data before saving
        if (!data.name || data.name === 'Erro ao acessar') {
          throw new Error('Nao foi possivel extrair nome do concorrente');
        }

        results.push({ ...data, status: 'success', scraped_at: timestamp });
        successCount++;
        this.log(taskId, `✅ ${data.name} (${data.platform}) - ${data.products?.length || 0} produtos, preco medio: ${data.prices?.media || 'N/A'}`);

        // Save to DB
        try {
          db.prepare(`
            INSERT INTO competitors (name, platform, url, products, prices, last_checked)
            VALUES (?, ?, ?, ?, ?, datetime('now'))
          `).run(data.name, data.platform, url, JSON.stringify(data.products), JSON.stringify(data.prices));
        } catch (dbErr) {
          this.log(taskId, `⚠️ Erro ao salvar no DB: ${dbErr.message}`);
        }
      } catch (err) {
        this.log(taskId, `❌ Erro ao acessar ${url}: ${err.message}`);
        results.push({ url, status: 'error', error: err.message, scraped_at: timestamp });
        failCount++;

        try {
          db.prepare(`
            INSERT INTO competitors (name, platform, url, products, prices, last_checked)
            VALUES (?, ?, ?, ?, ?, datetime('now'))
          `).run('Erro ao acessar', 'N/A', url, JSON.stringify([{ error: err.message }]), '{}');
        } catch (dbErr) {}
      }
    }

    this.log(taskId, `Concluido: ${successCount} sucesso, ${failCount} falhas de ${urls.length} URLs`);

    // Generate comparative analysis
    const analise = this.generateComparativeAnalysis(results, produto);

    return {
      plataforma: 'Monitor de Concorrentes',
      dados_coletados_em: timestamp,
      total_urls: urls.length,
      sucesso: successCount,
      falhas: failCount,
      concorrentes: results,
      analise_comparativa: analise,
      fontes: 'Dados extraidos em tempo real dos sites dos concorrentes',
    };
  }

  log(taskId, msg) { broadcast({ type: 'log', taskId, message: msg }); }

  async scrapeCompetitor(url, produto, nicho) {
    const response = await axios.get(url, {
      headers: {
        'User-Agent': USER_AGENT,
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7',
        'Accept-Encoding': 'gzip, deflate',
        'Connection': 'keep-alive',
      },
      timeout: 15000,
      maxRedirects: 5,
      validateStatus: (status) => status < 400,
    });

    if (response.status >= 300 && response.status < 400) {
      throw new Error(`Redirect para ${response.headers.location || 'URL desconhecido'}`);
    }

    const html = response.data;
    if (!html || html.length < 1000) {
      throw new Error('Pagina vazia ou bloqueada');
    }

    const $ = cheerio.load(html);
    const domain = new URL(url).hostname;
    const platform = this.detectPlatform(domain);

    let products = [];

    // Try platform-specific scraping
    switch (platform) {
      case 'Mercado Livre':
        products = this.scrapeMercadoLivre($, produto);
        break;
      case 'Shopee':
        products = this.scrapeShopee($, produto);
        break;
      case 'Amazon':
        products = this.scrapeAmazon($, produto);
        break;
      case 'Magazine Luiza':
        products = this.scrapeMagazineLuiza($, produto);
        break;
      default:
        products = this.scrapeGeneric($, produto);
        break;
    }

    // Validate products
    if (!products.length) {
      throw new Error(`Nenhum produto encontrado na pagina ${platform}`);
    }

    // Remove duplicates and invalid entries
    products = products.filter(p => p.nome && p.preco_valor > 0);
    const seen = new Set();
    products = products.filter(p => {
      const key = p.nome.toLowerCase().trim();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).slice(0, 20); // Limit to 20 products

    const prices = this.extractPriceStats(products);

    return {
      name: this.extractStoreName($, domain),
      platform,
      url,
      products: products.map(p => ({
        nome: p.nome,
        preco: `R$ ${p.preco_valor.toFixed(2)}`,
        preco_valor: p.preco_valor,
        condicao: p.condicao || 'Novo',
        frete_gratis: p.frete_gratis || false,
        vendidos: p.vendidos || 'N/A',
        avaliacao: p.avaliacao || 'N/A',
        total_avaliacoes: p.total_avaliacoes || '0',
        vendedor: p.vendedor || 'N/A',
      })),
      prices,
    };
  }

  detectPlatform(domain) {
    const domainLower = domain.toLowerCase();
    if (domainLower.includes('mercadolivre') || domainLower.includes('mercadolibre')) return 'Mercado Livre';
    if (domainLower.includes('shopee')) return 'Shopee';
    if (domainLower.includes('amazon')) return 'Amazon';
    if (domainLower.includes('magazineluiza') || domainLower.includes('magazine')) return 'Magazine Luiza';
    if (domainLower.includes('americanas')) return 'Americanas';
    if (domainLower.includes('aliexpress')) return 'AliExpress';
    if (domainLower.includes('casasbahia')) return 'Casas Bahia';
    if (domainLower.includes('submarino')) return 'Submarino';
    if (domainLower.includes('extra')) return 'Extra';
    if (domainLower.includes('walmart')) return 'Walmart';
    return 'Loja propria';
  }

  scrapeMercadoLivre($, produto) {
    const products = [];

    // Single product page
    const title = $('h1.ui-pdp-title').first().text().trim();
    const priceFraction = $('.ui-pdp-price .andes-money-amount__fraction').first().text().trim();

    if (title && priceFraction) {
      const priceDecimals = $('.ui-pdp-price .andes-money-amount__decimals').first().text().trim();
      const price = this.parsePriceML(priceFraction, priceDecimals);
      const seller = $('.ui-pdp-seller__nickname').first().text().trim();
      const sold = $('span.ui-pdp-subtitle:contains("vendidos")').text().trim();
      const rating = $('.ui-pdp-reviews__rating-summary__average').text().trim();
      const totalReviews = $('.ui-pdp-reviews__rating-summary__total').text().trim();
      const freeShipping = $('.ui-pdp-label--free_shipping').length > 0;

      products.push({
        nome: title,
        preco_valor: price,
        condicao: 'Novo',
        frete_gratis: freeShipping,
        vendedor: seller || 'N/A',
        vendidos: sold || 'N/A',
        avaliacao: rating || 'N/A',
        total_avaliacoes: totalReviews || '0',
      });
    }

    // Search results page
    if (products.length === 0) {
      $('div.ui-search-result__wrapper, li.ui-search-layout__item').each((i, el) => {
        const name = $(el).find('h2.ui-search-item__title').first().text().trim();
        const priceFrac = $(el).find('.andes-money-amount__fraction').first().text().trim();
        const priceDec = $(el).find('.andes-money-amount__decimals').first().text().trim();
        const freeShip = $(el).find('.ui-search-item__shipping-label').length > 0;
        const sold = $(el).find('.ui-search-item__subtitle').text().trim();

        if (name && priceFrac) {
          const price = this.parsePriceML(priceFrac, priceDec);
          products.push({
            nome: name,
            preco_valor: price,
            frete_gratis: freeShip,
            vendidos: sold || 'N/A',
          });
        }
      });
    }

    return products;
  }

  parsePriceML(fraction, decimals) {
    // ML prices: fraction is like "123" or "1.234", decimals is like "90"
    const cleanFraction = fraction.replace(/\./g, '').replace(/,/g, '');
    const cleanDecimals = decimals ? decimals.replace(/\./g, '').replace(/,/g, '') : '00';
    return parseFloat(`${cleanFraction}.${cleanDecimals}`);
  }

  scrapeShopee($, produto) {
    const products = [];

    // Product page
    const title = $('div._2TcckP, div._1W9t8a, span._3nR2LR').first().text().trim() ||
                  $('h1').first().text().trim();
    const priceText = $('div._30JE2a, div._29jU7S, div._18mBjU').first().text().trim();

    if (title && priceText) {
      const price = this.parsePrice(priceText);
      if (price > 0) {
        const sold = $('div._27py8A').first().text().trim();
        products.push({
          nome: title,
          preco_valor: price,
          vendidos: sold || 'N/A',
        });
      }
    }

    // Search results
    if (products.length === 0) {
      $('a.Sh1HE, a._1xv5eV, a._3cN-7L').each((i, el) => {
        const name = $(el).find('div._2N9hMI, div._18mBjU').first().text().trim();
        const priceT = $(el).find('div._30JE2a, div._29jU7S, div._18mBjU').first().text().trim();

        if (name && priceT) {
          const price = this.parsePrice(priceT);
          if (price > 0) {
            products.push({ nome: name, preco_valor: price });
          }
        }
      });
    }

    return products;
  }

  scrapeAmazon($, produto) {
    const products = [];

    // Product page
    const title = $('#productTitle').text().trim();
    const priceWhole = $('.a-price .a-price-whole').first().text().trim();
    const priceFraction = $('.a-price .a-price-fraction').first().text().trim();

    if (title && priceWhole) {
      const price = this.parsePriceAmazon(priceWhole, priceFraction);
      const rating = $('#acrPopover').attr('title') || 'N/A';
      const totalReviews = $('#acrCustomerReviewText').text().trim() || '0';

      products.push({
        nome: title,
        preco_valor: price,
        avaliacao: rating,
        total_avaliacoes: totalReviews,
      });
    }

    // Search results
    if (products.length === 0) {
      $('[data-component-type="s-search-result"]').each((i, el) => {
        const name = $(el).find('h2 a span').first().text().trim();
        const pWhole = $(el).find('.a-price .a-price-whole').first().text().trim();
        const pFrac = $(el).find('.a-price .a-price-fraction').first().text().trim();

        if (name && pWhole) {
          const price = this.parsePriceAmazon(pWhole, pFrac);
          if (price > 0) {
            products.push({ nome: name, preco_valor: price });
          }
        }
      });
    }

    return products;
  }

  parsePriceAmazon(whole, fraction) {
    const cleanWhole = whole.replace(/\./g, '').replace(/,/g, '');
    const cleanFraction = fraction ? fraction.replace(/\./g, '').replace(/,/g, '') : '00';
    return parseFloat(`${cleanWhole}.${cleanFraction}`);
  }

  scrapeMagazineLuiza($, produto) {
    const products = [];

    // Product page
    const title = $('h1.sc-ikZbCn').first().text().trim() || $('h1').first().text().trim();
    const priceText = $('span.ty-price-int').first().text().trim() ||
                      $('div[data-testid="price-value"]').first().text().trim();

    if (title && priceText) {
      const price = this.parsePrice(priceText);
      if (price > 0) {
        products.push({ nome: title, preco_valor: price });
      }
    }

    // Search results
    if (products.length === 0) {
      $('a.sc-khTbfu').each((i, el) => {
        const name = $(el).find('h2.sc-ikZbCn').text().trim();
        const pText = $(el).find('span.ty-price-int').first().text().trim();

        if (name && pText) {
          const price = this.parsePrice(pText);
          if (price > 0) {
            products.push({ nome: name, preco_valor: price });
          }
        }
      });
    }

    return products;
  }

  scrapeGeneric($, produto) {
    const products = [];

    // Try common e-commerce patterns
    $('.product-item, .product-card, .item, .product, [class*="product"], [class*="item"]').each((i, el) => {
      const name = $(el).find('h2, h3, .title, .name, [class*="title"], [class*="name"]').first().text().trim();
      const priceText = $(el).find('.price, .valor, .amount, [class*="price"], [class*="valor"]').first().text().trim();

      if (name && priceText && name.length > 5 && name.length < 200) {
        const price = this.parsePrice(priceText);
        if (price > 0) {
          products.push({ nome: name, preco_valor: price });
        }
      }
    });

    return products;
  }

  parsePrice(text) {
    if (!text) return 0;
    // Remove currency symbols and spaces, then parse
    const clean = text
      .replace(/R\$\s*/gi, '')
      .replace(/\./g, '')
      .replace(/,/g, '.')
      .replace(/[^\d.]/g, '');

    const match = clean.match(/(\d+\.?\d*)/);
    return match ? parseFloat(match[1]) : 0;
  }

  extractStoreName($, domain) {
    const ogName = $('meta[property="og:site_name"]').attr('content');
    if (ogName && ogName.length > 2) return ogName.trim();

    const title = $('title').text().trim();
    if (title) {
      const parts = title.split(/[-|]/);
      return parts[0].trim();
    }

    return domain.replace('www.', '').split('.')[0];
  }

  extractPriceStats(products) {
    const prices = products.map(p => p.preco_valor).filter(p => p > 0);
    if (!prices.length) return {};

    const sorted = [...prices].sort((a, b) => a - b);
    const sum = prices.reduce((a, b) => a + b, 0);
    const count = prices.length;
    const mid = Math.floor(count / 2);
    const median = count % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;

    return {
      menor: Math.min(...prices).toFixed(2),
      maior: Math.max(...prices).toFixed(2),
      media: (sum / count).toFixed(2),
      mediana: median.toFixed(2),
      total_produtos: count,
      desvio_padrao: this.standardDeviation(prices).toFixed(2),
    };
  }

  standardDeviation(arr) {
    const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
    const squareDiffs = arr.map(value => {
      const diff = value - mean;
      return diff * diff;
    });
    return Math.sqrt(squareDiffs.reduce((a, b) => a + b, 0) / arr.length);
  }

  generateComparativeAnalysis(results, produto) {
    const validResults = results.filter(r => r.status === 'success' && r.prices && r.prices.media);

    if (validResults.length < 2) {
      return {
        mensagem: 'Necessario pelo menos 2 concorrentes com dados para analise comparativa',
        concorrentes_analisados: validResults.length,
      };
    }

    const comparisons = validResults.map(r => ({
      concorrente: r.name,
      plataforma: r.platform,
      url: r.url,
      preco_medio: parseFloat(r.prices.media),
      menor_preco: parseFloat(r.prices.menor),
      maior_preco: parseFloat(r.prices.maior),
      mediana: parseFloat(r.prices.mediana),
      total_produtos: r.prices.total_produtos || 0,
      desvio_padrao: parseFloat(r.prices.desvio_padrao) || 0,
    }));

    const cheapest = comparisons.reduce((a, b) => (a.preco_medio < b.preco_medio ? a : b));
    const mostExpensive = comparisons.reduce((a, b) => (a.preco_medio > b.preco_medio ? a : b));
    const allPrices = comparisons.map(c => c.preco_medio);
    const overallAvg = allPrices.reduce((s, p) => s + p, 0) / allPrices.length;
    const overallMedian = this.median(allPrices);

    const priceSpread = ((mostExpensive.preco_medio - cheapest.preco_medio) / cheapest.preco_medio * 100).toFixed(1);

    const competitivePrice = overallAvg * 0.95;
    const profitablePrice = overallAvg * 1.10;

    return {
      concorrentes_analisados: comparisons,
      mais_barato: { nome: cheapest.concorrente, preco_medio: cheapest.preco_medio.toFixed(2), plataforma: cheapest.plataforma },
      mais_caro: { nome: mostExpensive.concorrente, preco_medio: mostExpensive.preco_medio.toFixed(2), plataforma: mostExpensive.plataforma },
      preco_medio_geral: overallAvg.toFixed(2),
      preco_mediana_geral: overallMedian.toFixed(2),
      diferenca_percentual: `${priceSpread}%`,
      faixa_recomendada: {
        competitivo: `R$ ${competitivePrice.toFixed(2)} (5% abaixo da media)`,
        rentavel: `R$ ${profitablePrice.toFixed(2)} (10% acima da media)`,
      },
      recomendacao: produto
        ? `Para "${produto}", o preco medio no mercado e R$ ${overallAvg.toFixed(2)}. Para ser competitivo, considere precificar entre R$ ${competitivePrice.toFixed(2)} e R$ ${profitablePrice.toFixed(2)}. O menor preco encontrado e R$ ${cheapest.preco_medio.toFixed(2)} no ${cheapest.concorrente} (${cheapest.plataforma}).`
        : `O preco medio entre os concorrentes e R$ ${overallAvg.toFixed(2)}.`,
      dados_coletados_em: new Date().toISOString(),
      fonte: 'Dados extraidos em tempo real dos sites dos concorrentes',
    };
  }

  median(arr) {
    const sorted = [...arr].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  }
}

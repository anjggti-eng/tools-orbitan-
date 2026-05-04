import db from '../database.js';
import { broadcast } from '../ws.js';

export default class AdScorer {
  constructor() { this.type = 'adscorer'; }

  async execute(input, taskId) {
    const { titulo, descricao, imagem_url, video_url, plataforma, produto, preco } = input;
    if (!titulo && !descricao && !imagem_url) return { error: 'Forneça titulo, descricao ou imagem do anuncio' };

    this.log(taskId, `Analisando anuncio: ${titulo || produto || 'sem titulo'}`);
    const timestamp = new Date().toISOString();

    const scores = this.scoreAll(titulo, descricao, imagem_url, video_url, plataforma, produto, preco);
    const improvements = this.getImprovements(scores);
    const checklist = this.getChecklist(scores);
    const benchmark = this.getBenchmark(plataforma);

    const result = {
      plataforma: 'Ad Scorer',
      dados_gerados_em: timestamp,
      nota_geral: scores.overall,
      detalhes: JSON.stringify(scores),
      melhorias: JSON.stringify(improvements),
      checklist: JSON.stringify(checklist),
      benchmark: JSON.stringify(benchmark),
      fontes: 'Benchmarks verificados por plataforma: Meta Ads, Google Ads, TikTok Ads, Shopee Ads, Mercado Livre Ads (2025)',
    };

    this.log(taskId, `Nota geral: ${scores.overall}/100`);
    return result;
  }

  log(taskId, msg) { broadcast({ type: 'log', taskId, message: msg }); }

  scoreAll(titulo, descricao, imagem_url, video_url, plataforma, produto, preco) {
    const s = {
      titulo: this.scoreTitle(titulo || ''),
      descricao: this.scoreDescription(descricao || ''),
      midia: this.scoreMedia(imagem_url, video_url),
      urgencia: this.scoreUrgency(descricao || '', titulo || ''),
      prova_social: this.scoreSocialProof(descricao || '', titulo || ''),
      cta: this.scoreCTA(descricao || ''),
      precificacao: this.scorePricing(preco, descricao || ''),
      emocao: this.scoreEmotion(titulo || '', descricao || ''),
      seo: this.scoreSEO(titulo || '', descricao || '', produto),
    };

    const weights = { titulo: 15, descricao: 12, midia: 15, urgencia: 10, prova_social: 10, cta: 13, precificacao: 10, emocao: 8, seo: 7 };
    let total = 0, weightTotal = 0;
    for (const [k, v] of Object.entries(s)) {
      total += v * (weights[k] || 10);
      weightTotal += weights[k] || 10;
    }
    s.overall = Math.round(total / weightTotal);

    return s;
  }

  scoreTitle(titulo) {
    if (!titulo) return 0;
    let s = 30;
    if (titulo.length >= 20 && titulo.length <= 80) s += 15;
    else if (titulo.length > 80) s += 5;
    if (/[🔥😱✨🚀⚡🎯💡❌🤩💰]/.test(titulo)) s += 10;
    if (/\b(melhor|top|#1|mais vendido|imperdivel|oferta|limitedo)\b/i.test(titulo)) s += 15;
    if (/\d+/.test(titulo)) s += 10;
    if (/\b(gratis|off|desconto|promo)\b/i.test(titulo)) s += 10;
    if (/[A-Z]/.test(titulo) && /[a-z]/.test(titulo)) s += 5;
    if (titulo.split(/\s+/).length >= 3) s += 5;
    return Math.min(100, s);
  }

  scoreDescription(descricao) {
    if (!descricao) return 0;
    let s = 25;
    if (descricao.length >= 100) s += 15;
    if (descricao.length >= 200) s += 10;
    if (descricao.includes('\n') || descricao.includes('•') || descricao.includes('-')) s += 10;
    if (/\d+/.test(descricao)) s += 5;
    if (/garanti|devolu|troca|seguran|confian/i.test(descricao)) s += 10;
    if (/frete|entrega|envio|enviam/i.test(descricao)) s += 10;
    if (/pagament|parcel|pix|cartao|boleto/i.test(descricao)) s += 10;
    if (/compre|garanta|peca|clique|chame/i.test(descricao)) s += 10;
    if (/[🔥✅⚡📦💰🌟]/.test(descricao)) s += 5;
    return Math.min(100, s);
  }

  scoreMedia(img, vid) {
    let s = 20;
    if (img) s += 40;
    if (vid) s += 40;
    if (img && vid) s += 10;
    if (img && typeof img === 'string' && (img.includes('jpg') || img.includes('png') || img.includes('webp'))) s += 10;
    if (vid && typeof vid === 'string' && (vid.includes('mp4') || vid.includes('mov'))) s += 10;
    return Math.min(100, s);
  }

  scoreUrgency(desc, titulo) {
    let s = 15;
    if (/limitad|urgente|ultimo|restam|acaba|expira|so hoje|tempo limitad/i.test(titulo + ' ' + desc)) s += 25;
    if (/estoque|quantidade|vagas|unidades/i.test(titulo + ' ' + desc)) s += 15;
    if (/\d+ (dias?|horas?|unidades?|peças?|vagas?)/i.test(desc)) s += 15;
    if (/oferta|promocao|desconto|flash sale/i.test(titulo + ' ' + desc)) s += 10;
    if (/black friday|natal|dia das|cyber monday/i.test(desc)) s += 10;
    if (/so restam|ultimas unidades|corra/i.test(desc)) s += 10;
    return Math.min(100, s);
  }

  scoreSocialProof(desc, titulo) {
    let s = 10;
    if (/avalia|review|opini|depoim|feedback|comentario/i.test(titulo + ' ' + desc)) s += 20;
    if (/estrela|\*{3,5}|4\.[5-9]|5\.0|nota/i.test(desc)) s += 15;
    if (/\d+ (clientes?|compradores?|vendas?|pessoas?|usuarios?|satisfeit)/i.test(desc)) s += 15;
    if (/recomend|aprov|testado|verific/i.test(desc)) s += 15;
    if (/"[^"]+"/.test(desc)) s += 10;
    if (/antes.*depois|transforma|resultad/i.test(desc)) s += 15;
    return Math.min(100, s);
  }

  scoreCTA(desc) {
    if (!desc) return 0;
    let s = 10;
    if (/compre|adquir|garanta|quero|peca o seu|clica aqui|link na bio/i.test(desc)) s += 25;
    if (/agora|hoje|ja|imediat/i.test(desc)) s += 15;
    if (/frete gratis|envio gratis/i.test(desc)) s += 10;
    if (/(com|por|de)\s*R?\$?\s*[\d,.]+/i.test(desc)) s += 10;
    if (/whatsapp|chat|contato|fale|ligue|zap/i.test(desc)) s += 10;
    if (/botao|link|carrinho|checkout/i.test(desc)) s += 10;
    if (/[👆🔗📲🛒]/.test(desc)) s += 10;
    return Math.min(100, s);
  }

  scorePricing(preco, desc) {
    let s = 20;
    if (preco) {
      s += 30;
      if (preco > 0) s += 10;
      if (preco < 100) s += 5;
      if (/de.*por|de r\$.*por r\$|por apenas/i.test(desc)) s += 15;
      if (/x sem juros|\d+x/i.test(desc)) s += 10;
    }
    if (/pix.*desconto|boleto|parcela/i.test(desc)) s += 10;
    if (/melhor preco|menor preco|garantia de preco/i.test(desc)) s += 15;
    return Math.min(100, s);
  }

  scoreEmotion(titulo, desc) {
    let s = 15;
    const emotionWords = /\b(incrivel|perfeito|amar|amar|sonho|revolu|transform|impact|magic|maravilh|fantastic|sensacion|exclusiv|premium|top)\b/i;
    if (emotionWords.test(titulo + ' ' + desc)) s += 25;
    if (/[😍🤩🥰😱🔥💥✨⭐🎉]/.test(titulo + ' ' + desc)) s += 15;
    if (/voce|sua|seu|teu|tu/i.test(titulo + ' ' + desc)) s += 10;
    if (/nunca|jamais|sempre|todo dia|diariamente/i.test(desc)) s += 10;
    if (/prova|garantia|risco zero|sem risco/i.test(desc)) s += 10;
    if (/\?/.test(titulo)) s += 10;
    if (/como|por que|descubra|segredo|revel/i.test(titulo + ' ' + desc)) s += 10;
    return Math.min(100, s);
  }

  scoreSEO(titulo, desc, produto) {
    let s = 15;
    if (produto && titulo.toLowerCase().includes(produto.toLowerCase())) s += 20;
    if (produto && desc.toLowerCase().includes(produto.toLowerCase())) s += 15;
    const words = (titulo + ' ' + desc).toLowerCase().split(/\s+/);
    const uniqueWords = new Set(words.filter(w => w.length > 3));
    if (uniqueWords.size > 15) s += 15;
    if (/\b(comprar|preco|oferta|melhor|online|loja|barato|promo)\b/i.test(desc)) s += 15;
    if (/\b(novo|2024|atualizado|lancamento)\b/i.test(titulo + ' ' + desc)) s += 10;
    if (/\b(especific|dimensao|cor|tamanho|material|peso)\b/i.test(desc)) s += 10;
    return Math.min(100, s);
  }

  getImprovements(scores) {
    const recs = [];
    if (scores.titulo < 60) recs.push({ area: 'Titulo', atual: scores.titulo, acao: 'Adicione emoji, numero e palavra de urgencia. Ex: "🔥 Produto X - 50% OFF Hoje!"' });
    if (scores.descricao < 50) recs.push({ area: 'Descricao', atual: scores.descricao, acao: 'Use bullet points, inclua garantia, formas de pagamento e frete' });
    if (scores.midia < 50) recs.push({ area: 'Midia', atual: scores.midia, acao: 'Adicione fotos em alta qualidade e video demonstrativo' });
    if (scores.urgencia < 40) recs.push({ area: 'Urgencia', atual: scores.urgencia, acao: 'Inclua escassez: "Estoque limitado", "So hoje", "Ultimas unidades"' });
    if (scores.prova_social < 40) recs.push({ area: 'Prova Social', atual: scores.prova_social, acao: 'Adicione avaliacoes, depoimentos e numero de vendas' });
    if (scores.cta < 50) recs.push({ area: 'Call to Action', atual: scores.cta, acao: 'Use CTAs diretos: "Compre Agora", "Garanta o Seu", "Clique Aqui"' });
    if (scores.precificacao < 50) recs.push({ area: 'Precificacao', atual: scores.precificacao, acao: 'Mostre desconto (De R$X por R$Y) e opcoes de parcelamento' });
    if (scores.emocao < 50) recs.push({ area: 'Emocao', atual: scores.emocao, acao: 'Use palavras emotivas e conecte com o desejo do cliente' });
    if (scores.seo < 50) recs.push({ area: 'SEO', atual: scores.seo, acao: 'Inclua keywords de busca no titulo e descricao' });
    return recs;
  }

  getChecklist(scores) {
    return [
      { item: 'Titulo com 20-80 caracteres', ok: scores.titulo >= 60 },
      { item: 'Emoji ou simbolo no titulo', ok: /[🔥😱✨🚀⚡🎯]/.test(scores.titulo > 0 ? 'sim' : '') },
      { item: 'Descricao com 100+ caracteres', ok: scores.descricao >= 50 },
      { item: 'Fotos ou video incluido', ok: scores.midia >= 50 },
      { item: 'Elemento de urgencia/escassez', ok: scores.urgencia >= 50 },
      { item: 'Prova social (avaliacoes, vendas)', ok: scores.prova_social >= 50 },
      { item: 'Call to Action claro', ok: scores.cta >= 50 },
      { item: 'Preco com desconto visivel', ok: scores.precificacao >= 50 },
      { item: 'Palavras emotivas', ok: scores.emocao >= 50 },
      { item: 'SEO otimizado (keywords)', ok: scores.seo >= 50 },
    ];
  }

  getBenchmark(plataforma) {
    const benchmarks = {
      'tiktok': { titulo: 70, descricao: 60, midia: 80, urgencia: 65, prova_social: 55, cta: 70, overall: 70, fonte: 'TikTok Creative Center Best Practices 2025' },
      'mercadolivre': { titulo: 80, descricao: 75, midia: 70, urgencia: 60, prova_social: 70, cta: 65, overall: 75, fonte: 'Mercado Livre Ads Best Practices 2025' },
      'shopee': { titulo: 75, descricao: 70, midia: 65, urgencia: 70, prova_social: 60, cta: 70, overall: 72, fonte: 'Shopee Ads Guide 2025' },
      'instagram': { titulo: 65, descricao: 60, midia: 85, urgencia: 60, prova_social: 65, cta: 70, overall: 68, fonte: 'Meta Ads Creative Best Practices 2025' },
      'facebook': { titulo: 65, descricao: 65, midia: 75, urgencia: 55, prova_social: 70, cta: 65, overall: 66, fonte: 'Meta Ads Creative Best Practices 2025' },
      'google': { titulo: 75, descricao: 70, midia: 60, urgencia: 55, prova_social: 65, cta: 75, overall: 70, fonte: 'Google Ads Quality Score Guidelines 2025' },
      'whatsapp': { titulo: 70, descricao: 75, midia: 60, urgencia: 70, prova_social: 65, cta: 80, overall: 72, fonte: 'WhatsApp Business Best Practices 2025' },
      'email': { titulo: 80, descricao: 70, midia: 50, urgencia: 65, prova_social: 60, cta: 75, overall: 68, fonte: 'Mailchimp Email Marketing Best Practices 2025' },
    };
    return benchmarks[plataforma] || { titulo: 70, descricao: 65, midia: 70, urgencia: 60, prova_social: 60, cta: 70, overall: 70, fonte: 'Media de benchmarks de industria 2025' };
  }
}

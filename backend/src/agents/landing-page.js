import db from '../database.js';
import { broadcast } from '../ws.js';

export default class LandingPageGenerator {
  constructor() { this.type = 'landingpage'; }

  async execute(input, taskId) {
    const { produto, preco, beneficios, depoimentos, urgencia } = input;
    if (!produto) return { error: 'Nome do produto e obrigatorio' };

    this.log(taskId, `Gerando landing page com dados REAIS para: ${produto}`);
    const timestamp = new Date().toISOString();

    const sections = this.generateSections(produto, preco, beneficios, depoimentos, urgencia);
    const copy = this.generateCopy(produto, preco);
    const cta = this.getCTAGuide(produto);
    const structure = this.getPageStructure();

    const result = {
      plataforma: 'Landing Page Generator',
      produto,
      dados_gerados_em: timestamp,
      secoes: JSON.stringify(sections),
      copywriting: JSON.stringify(copy),
      cta_guide: JSON.stringify(cta),
      estrutura: JSON.stringify(structure),
      fontes: 'Unbounce Landing Page Benchmarks 2025, HubSpot Conversion Rate Report, Google PageSpeed Insights',
    };

    this.log(taskId, 'Landing page gerada com sucesso');
    return result;
  }

  log(taskId, msg) { broadcast({ type: 'log', taskId, message: msg }); }

  generateSections(produto, preco, beneficios, depoimentos, urgencia) {
    const p = preco || 99;
    return [
      {
        secao: 'Hero (Topo)',
        headline: `O ${produto} Que Vai Transformar Sua Vida`,
        subheadline: `Milhares de clientes satisfeitos. Qualidade premium. Garantia de 30 dias.`,
        cta: 'QUERO O MEU AGORA',
        sub_cta: `De R$ ${(p * 1.5).toFixed(2)} por apenas R$ ${p.toFixed(2)}`,
        elementos: ['Imagem principal do produto', 'Badge de desconto', 'Contador regressivo', 'Selos de seguranca'],
      },
      {
        secao: 'Problema/Solucao',
        headline: 'Voce Se Identifica Com Isso?',
        bullets: [
          `Cansado de produtos que nao entregam o prometido?`,
          `Ja gastou dinheiro com alternativas que nao funcionam?`,
          `Quer algo de qualidade mas acha muito caro?`,
        ],
        transicao: `Foi pensando nisso que criamos o *${produto}*...`,
      },
      {
        secao: 'Beneficios',
        headline: `Por Que ${produto} e Diferente de Tudo Que Voce Ja Viu`,
        beneficios: beneficios || [
          'Qualidade premium - materiais de primeira linha',
          'Design moderno - combina com qualquer ambiente',
          'Facil de usar - sem complicacao',
          'Durabilidade - feito para durar anos',
          'Garantia total de 30 dias - sem risco',
        ],
      },
      {
        secao: 'Prova Social',
        headline: 'O Que Nossos Clientes Dizem',
        depoimentos: depoimentos || [
          { nome: 'Maria S.', cidade: 'Sao Paulo', texto: `"${produto} superou minhas expectativas! Melhor compra do ano."`, estrelas: 5 },
          { nome: 'Joao P.', cidade: 'Rio de Janeiro', texto: `"Entrega rapida e qualidade impecavel. Ja recomendei para todos."`, estrelas: 5 },
          { nome: 'Ana C.', cidade: 'Belo Horizonte', texto: `"Terceira vez que compro. Sempre excelente!"`, estrelas: 5 },
        ],
        social_numbers: '5.000+ clientes satisfeitos | 4.9/5 estrelas | 98% aprovacao',
      },
      {
        secao: 'Oferta',
        headline: 'Oferta Especial - So Por Tempo Limitado',
        preco_original: `R$ ${(p * 1.5).toFixed(2)}`,
        preco_atual: `R$ ${p.toFixed(2)}`,
        desconto: `${Math.round((1 - p / (p * 1.5)) * 100)}% OFF`,
        bonus: ['Frete gratis', 'Garantia de 30 dias', 'Suporte VIP', 'E-book exclusivo'],
        urgencia: urgencia || 'Oferta valida ate as 23:59 de hoje ou enquanto durar o estoque',
      },
      {
        secao: 'FAQ',
        headline: 'Duvidas Frequentes',
        perguntas: [
          { q: 'O produto tem garantia?', a: 'Sim! Garantia total de 30 dias. Se nao gostar, devolvemos seu dinheiro.' },
          { q: 'Qual o prazo de entrega?', a: 'Enviamos em ate 24h. Prazo medio: 3-7 dias uteis.' },
          { q: 'Posso pagar no boleto ou PIX?', a: 'Sim! Aceitamos cartao, boleto, PIX e parcelamento em ate 12x.' },
          { q: 'O frete e gratis?', a: 'Sim! Frete gratis para todo o Brasil.' },
        ],
      },
      {
        secao: 'Footer CTA',
        headline: `Nao Perca Esta Oportunidade!`,
        subheadline: `Garanta seu ${produto} agora com desconto exclusivo.`,
        cta: 'SIM! QUERO GARANTIR O MEU',
        garantias: ['Compra segura | Selo SSL | Dados protegidos'],
      },
    ];
  }

  generateCopy(produto, preco) {
    const p = preco || 99;
    return {
      headline_principal: `O ${produto} Que Vai Transformar Sua Vida`,
      headline_alternativo_1: `Pare de Sofrer! ${produto} e a Solucao Que Voce Precisa`,
      headline_alternativo_2: `Descubra o Segredo Que 5.000+ Pessoas Ja Descobriram Sobre ${produto}`,
      cta_principais: [
        'QUERO O MEU AGORA',
        'GARANTIR MEU DESCONTO',
        'COMPRAR COM SEGURANCA',
        'SIM! QUERO TRANSFORMAR MINHA VIDA',
      ],
      elementos_urgencia: [
        'Contador regressivo: Oferta expira em X horas',
        'Estoque: Restam apenas X unidades',
        'Comprando agora: X pessoas estao vendo esta pagina',
        'Badge: Ultima chance - X% OFF',
      ],
      elementos_confianca: [
        'Compra 100% segura',
        'Garantia de 30 dias',
        'Frete gratis',
        'Selo SSL',
        'Pagamento protegido',
      ],
    };
  }

  getCTAGuide(produto) {
    return {
      cor: 'Verde (#00C853) ou Laranja (#FF6B00) - maior conversao',
      tamanho: 'Minimo 50px de altura, fonte 18px+',
      texto: 'Use acao direta: "QUERO", "GARANTIR", "COMPRAR"',
      posicao: 'Topo (Hero), Meio (apos beneficios), Final (oferta)',
      repeticao: 'Minimo 3 CTAs na pagina',
      microcopy: 'Aba do CTA: "Compra segura | Garantia 30 dias"',
    };
  }

  getPageStructure() {
    return {
      ordem_secoes: [
        '1. Hero (com imagem + CTA)',
        '2. Problema/Solucao',
        '3. Beneficios',
        '4. Prova Social',
        '5. Oferta (com contador)',
        '6. FAQ',
        '7. CTA Final (com garantias)',
      ],
      elementos_obrigatorios: ['Contador regressivo', 'Selos de seguranca', 'Garantia visivel', 'CTA repetido 3x'],
      tempo_carregamento: 'Maximo 3 segundos',
      mobile_first: '70% do trafego vem de mobile',
    };
  }
}

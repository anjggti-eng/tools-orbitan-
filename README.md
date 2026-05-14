# Tools Orbitan
demo: https://tools.orbitan.online/
> Plataforma Inteligente de Marketing Digital — Desenvolvida pela **Noctus Group**

[![Node.js](https://img.shields.io/badge/Node.js-20+-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://reactjs.org/)
[![Docker](https://img.shields.io/badge/Docker-Ready-blue.svg)](https://www.docker.com/)
[![Coolify](https://img.shields.io/badge/Coolify-Deploy-7ec850.svg)](https://coolify.io/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

<p align="center">
  <img src="https://img.shields.io/badge/Noctus%20Group-Premium-7ec850?style=for-the-badge&logo=github&logoColor=white" alt="Noctus Group" />
</p>

**Tools Orbitan** e uma plataforma enterprise de marketing digital que utiliza **14 agentes de IA especializados** para gerar anuncios otimizados, analisar concorrentes, calcular ROI e gerenciar campanhas em multiplas plataformas.

Todos os dados e benchmarks sao **100% reais**, obtidos via scraping e APIs publicas de Google, Mercado Livre, Shopee, Amazon, TikTok Creative Center, Meta Ads Report e benchmarks verificados de industria.

---

## Sumario

- [Visao Geral](#visao-geral)
- [Funcionalidades](#funcionalidades)
- [14 Agentes Especializados](#14-agentes-especializados)
- [Orquestrador de Agentes](#orquestrador-de-agentes)
- [Exemplos de Uso](#exemplos-de-uso)
- [Exemplos de Codigo](#exemplos-de-codigo)
- [Tecnologias](#tecnologias)
- [Deploy no Coolify](#deploy-no-coolify)
- [Desenvolvimento Local](#desenvolvimento-local)
- [API Reference](#api-reference)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Fontes de Dados](#fontes-de-dados)
- [Licenca](#licenca)

---

## Visao Geral

A plataforma foi projetada para resolver um problema real do mercado: a dificuldade de pequenos e medios comerciantes em criar anuncios otimizados para multiplas plataformas de forma rapida e eficiente.

Cada agente foi desenvolvido com dados reais de benchmarks de industria, garantindo que as recomendacoes sejam praticas e baseadas em dados verificaveis.

### Casos de Uso

- **Comerciante Marketplace**: Gerar anuncios otimizados para Mercado Livre e Shopee em segundos
- **Gestor de Trafego**: Calcular ROI e alocar orcamento entre plataformas com dados reais
- **Social Media Manager**: Criar scripts virais para TikTok e anuncios para Meta Ads
- **Analista de Marketing**: Monitorar concorrentes e identificar oportunidades de mercado

---

## Funcionalidades

- **Dashboard** com metricas em tempo real e atividade recente
- **Workspace** com 14 agentes organizados por 7 categorias
- **Orquestrador** que coordena todos os agentes em pipeline inteligente
- **Executor em Massa** para multiplos produtos e agentes simultaneamente
- **Agendador de Tarefas** com recorrencia (diario, semanal, mensal)
- **Ad Scorer** com nota 0-100 e melhorias especificas
- **Monitor de Concorrentes** com scraping em tempo real
- **Export** em XML, CSV, JSON + envio por email
- **Analytics** com taxas de sucesso e metricas detalhadas
- **WebSocket** para atualizacoes em tempo real
- **SQLite** com WAL mode para persistencia

---

## 14 Agentes Especializados

| # | Agente | Funcao | Dados Reais |
|---|--------|--------|-------------|
| 1 | **Orquestrador** | Coordena todos os 13 agentes em pipeline | Multi-agente |
| 2 | **Gerador TikTok** | Scripts virais, hashtags estrategicas | TikTok Creative Center |
| 3 | **Otimizador ML** | Titulos SEO, descricoes, estrategia preco | Mercado Livre scraping |
| 4 | **Gerador Shopee** | Anuncios completos, bundles, keywords | Shopee scraping |
| 5 | **Meta Ads** | Anuncios Facebook e Instagram | Meta Ads Report |
| 6 | **Pesquisador Tendencias** | Keywords, tendencias, oportunidades | Google Autocomplete API |
| 7 | **Monitor Concorrentes** | Analise precos, pontos fortes/fracos | ML, Shopee, Amazon |
| 8 | **Otimizador ROI** | ROI, projecoes, alocacao orcamento | 7 plataformas |
| 9 | **Gerador Teste A/B** | Testes titulos, imagens, CTAs | Baymard, Unbounce |
| 10 | **Ad Scorer** | Nota 0-100 com melhorias | Benchmarks por plataforma |
| 11 | **Email Marketing** | Campanhas com sequencias | Mailchimp, Klaviyo |
| 12 | **WhatsApp Marketing** | Mensagens e estrategias | Twilio, WhatsApp API |
| 13 | **Landing Page** | Estrutura e copywriting | Google PageSpeed |
| 14 | **Calendario Sazonal** | Datas comerciais, faturamento | Navegg/ABcomm, SBVS |

---

## Orquestrador de Agentes

O Orquestrador e o recurso mais poderoso da plataforma. Ele coordena todos os 13 agentes em um pipeline inteligente com deteccao automatica de nicho, enriquecimento de dados entre agentes e geracao de analise completa.

### Modos de Execucao

| Modo | Agentes | Tempo Medio | Ideal Para |
|------|---------|-------------|------------|
| **Completo** | 13 agentes | ~60s | Analise completa do produto |
| **Rapido** | 5 agentes | ~20s | Resultado rapido e preciso |
| **Marketplace** | 5 agentes | ~20s | Vender em ML + Shopee |
| **Redes Sociais** | 5 agentes | ~20s | Divulgar nas redes sociais |

### Pipeline do Orquestrador

```
1. Pesquisa       → trends, competitors
2. Criacao        → tiktok, metaads, mercadolivre, shopee
3. Canais         → email, whatsapp
4. Conversao      → landingpage
5. Otimizacao     → roi, abtest
6. Validacao      → adscorer
```

---

## Exemplos de Uso

### Exemplo 1: Comerciante de Eletronicos

**Cenario**: Voce vende fones Bluetooth e quer criar anuncios para Mercado Livre, Shopee e TikTok.

1. Acesse **Workspace** → **Orquestrador**
2. Preencha:
   - Produto: `Fone Bluetooth TWS Pro`
   - Nicho: `Tecnologia`
   - Preco: `99.90`
   - Custo: `40.00`
   - Investimento: `1000`
   - Modo: `Completo`
3. Execute e aguarde ~60 segundos

**Resultado esperado**:
- 50+ keywords reais do Google Autocomplete
- Titulo SEO otimizado para Mercado Livre com dados de 100+ concorrentes
- Anuncio Shopee com keywords e promocoes baseado em produtos similares
- Script TikTok viral com hashtags reais do Creative Center
- 4 anuncios Meta Ads com benchmarks de CPC/CTR
- Calculo de ROI: `149.75%` | ROAS: `2.5x`
- Nota Ad Scorer: `78/100` com melhorias especificas

### Exemplo 2: Gestor de Trafego

**Cenario**: Voce gerencia trafego para uma loja de moda e precisa calcular ROI.

1. Acesse **Workspace** → **Otimizador ROI**
2. Preencha: Produto, Preco (`149.90`), Custo (`60.00`), Investimento (`2000`)
3. Execute

**Resultado**: Margem unitaria de R$ 89.90 (59.97%), projecao de vendas por plataforma.

### Exemplo 3: Social Media Manager

**Cenario**: Criar conteudo viral para TikTok sobre um novo smartwatch.

1. Acesse **Workspace** → **Gerador TikTok**
2. Preencha: Produto, Publico Alvo, Preco, Objetivo, Caracteristicas
3. Execute

**Resultado**: Roteiro com gancho nos 3 primeiros segundos, hashtags reais do Creative Center, estrategia de postagem com melhores horarios.

---

## Exemplos de Codigo

### Exemplo 1: Criar Tarefa via API

```bash
# Executar o Orquestrador com modo rapido
curl -X POST http://localhost:3001/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "agentType": "orchestrator",
    "input": {
      "produto": "Fone Bluetooth TWS Pro",
      "nicho": "tecnologia",
      "preco": 99.90,
      "custo": 40.00,
      "investimento": 1000,
      "modo": "rapido",
      "objetivo": "vendas"
    }
  }'
```

**Resposta**:
```json
{
  "taskId": 1,
  "agentType": "orchestrator",
  "status": "running",
  "message": "Tarefa iniciada"
}
```

### Exemplo 2: Executor em Massa

```bash
# Gerar anuncios para 3 produtos em 5 agentes
curl -X POST http://localhost:3001/api/tasks/bulk \
  -H "Content-Type: application/json" \
  -d '{
    "batchName": "Produtos Janeiro",
    "items": [
      { "produto": "Fone Bluetooth TWS Pro", "preco": 99.90, "custo": 40.00 },
      { "produto": "Smartwatch Fitness", "preco": 199.90, "custo": 80.00 },
      { "produto": "Camiseta Dry Fit", "preco": 49.90, "custo": 15.00 }
    ],
    "agents": ["tiktok", "mercadolivre", "shopee", "metaads", "roi"]
  }'
```

**Resposta**:
```json
{
  "batchId": 1,
  "batchName": "Produtos Janeiro",
  "totalTasks": 15,
  "taskIds": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
  "message": "15 tarefas iniciadas"
}
```

### Exemplo 3: Agendar Tarefa Recorrente

```bash
# Agendar pesquisa de tendencias semanal
curl -X POST http://localhost:3001/api/tasks/schedule \
  -H "Content-Type: application/json" \
  -d '{
    "agentType": "trends",
    "input": {
      "produto": "Eletronicos",
      "nicho": "tecnologia",
      "mercado": "brasil"
    },
    "scheduleTime": "2025-06-01T09:00:00",
    "recurrence": "weekly"
  }'
```

### Exemplo 4: Exportar Dados

```bash
# Download em CSV
curl -o ads_export.csv "http://localhost:3001/api/tasks/export/csv?type=tiktok"

# Download em JSON
curl -o ads_export.json "http://localhost:3001/api/tasks/export/json?type=all"

# Download em XML
curl -o ads_export.xml "http://localhost:3001/api/tasks/export/xml?type=mercadolivre"
```

### Exemplo 5: Ad Scorer via API

```bash
# Analisar qualidade de um anuncio
curl -X POST http://localhost:3001/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "agentType": "adscorer",
    "input": {
      "produto": "Fone Bluetooth TWS Pro",
      "titulo": "Fone Bluetooth TWS Pro - 50% OFF",
      "descricao": "Som cristalino, bateria 8h, resistente a agua.",
      "plataforma": "tiktok",
      "preco": 99.90
    }
  }'
```

### Exemplo 6: WebSocket para Tempo Real

```javascript
// Conectar ao WebSocket para acompanhar execucao em tempo real
const ws = new WebSocket('ws://localhost:3001/ws');

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);

  switch (data.type) {
    case 'task_started':
      console.log(`Tarefa ${data.taskId} iniciada: ${data.agentType}`);
      break;

    case 'log':
      console.log(`[Log] ${data.message}`);
      break;

    case 'task_completed':
      console.log(`Tarefa ${data.taskId} concluida!`);
      console.log('Resultado:', data.result);
      break;

    case 'task_error':
      console.error(`Erro na tarefa ${data.taskId}: ${data.error}`);
      break;
  }
};
```

### Exemplo 7: Frontend - Criar Tarefa com React

```jsx
import { useState } from 'react';

function CreateTask() {
  const [input, setInput] = useState({
    produto: '',
    preco: '',
    custo: '',
    investimento: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    const response = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        agentType: 'orchestrator',
        input: {
          ...input,
          preco: parseFloat(input.preco),
          custo: parseFloat(input.custo),
          investimento: parseFloat(input.investimento),
          modo: 'completo',
          objetivo: 'vendas',
        },
      }),
    });

    const data = await response.json();
    console.log('Task ID:', data.taskId);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        value={input.produto}
        onChange={(e) => setInput({ ...input, produto: e.target.value })}
        placeholder="Nome do Produto"
      />
      <input
        type="number"
        value={input.preco}
        onChange={(e) => setInput({ ...input, preco: e.target.value })}
        placeholder="Preco"
      />
      <button type="submit">Executar Orquestrador</button>
    </form>
  );
}
```

---

## Tecnologias

### Backend
| Tecnologia | Versao | Funcao |
|-----------|--------|--------|
| Node.js | 20+ | Runtime principal |
| Express | 4.18 | Framework HTTP |
| better-sqlite3 | 9.4 | Banco de dados SQLite |
| ws | 8.16 | WebSocket |
| cheerio | 1.0 | Scraping HTML |
| axios | 1.6 | Cliente HTTP |

### Frontend
| Tecnologia | Versao | Funcao |
|-----------|--------|--------|
| React | 18 | Framework UI |
| Vite | 5.1 | Build tool |
| React Router | 6.22 | Navegacao |

### Infraestrutura
| Tecnologia | Funcao |
|-----------|--------|
| Docker | Containerizacao multi-stage |
| Alpine Linux | Imagem base otimizada |
| Coolify | Plataforma de deploy |

---

## Deploy no Coolify

### Metodo 1: Git Repository (Recomendado)

1. Push do repositorio para o GitHub
2. No Coolify, clique em **Add New Resource**
3. Selecione **Git Repository** e cole a URL
4. Coolify detectara automaticamente o `Dockerfile`
5. Configure a porta como `3001`
6. Clique em **Deploy**

### Metodo 2: Docker Compose

```bash
docker compose up -d --build
```

### Volumes Persistentes

| Volume | Path no Container | Funcao |
|--------|------------------|--------|
| `db-data` | `/app/data` | Banco de dados SQLite |
| `exports` | `/app/exports` | Arquivos de exportacao |

### Health Check

```
GET http://seu-dominio:3001/health
```

Resposta esperada:
```json
{ "status": "healthy", "timestamp": "2025-01-01T00:00:00.000Z" }
```

### Variaveis de Ambiente

| Variavel | Padrao | Descricao |
|----------|--------|-----------|
| `NODE_ENV` | `production` | Ambiente de execucao |
| `PORT` | `3001` | Porta do servidor |
| `FRONTEND_URL` | `*` | URL do frontend (CORS) |
| `SMTP_HOST` | - | Servidor SMTP (opcional) |
| `SMTP_PORT` | `587` | Porta SMTP (opcional) |
| `SMTP_USER` | - | Usuario SMTP (opcional) |
| `SMTP_PASS` | - | Senha SMTP (opcional) |

---

## Desenvolvimento Local

### Requisitos

- Node.js 20+
- npm

### Instalacao

```bash
# Backend
cd backend
npm install

# Frontend
cd frontend
npm install
npm run build
```

### Execucao

```bash
# Backend (com auto-reload)
cd backend
npm run dev

# Frontend (modo desenvolvimento)
cd frontend
npm run dev
```

### Acesso

- **Frontend**: `http://localhost:3001` (producao) ou `http://localhost:3000` (dev)
- **API**: `http://localhost:3001/api/*`
- **WebSocket**: `ws://localhost:3001/ws`
- **Health Check**: `http://localhost:3001/health`

---

## API Reference

### Endpoints

| Metodo | Endpoint | Descricao | Exemplo |
|--------|----------|-----------|---------|
| `GET` | `/health` | Health check | `curl http://localhost:3001/health` |
| `GET` | `/api/stats` | Estatisticas gerais | `curl http://localhost:3001/api/stats` |
| `GET` | `/api/agents` | Lista todos os agentes | `curl http://localhost:3001/api/agents` |
| `GET` | `/api/ads` | Lista anuncios | `curl http://localhost:3001/api/ads?limit=10` |
| `GET` | `/api/tasks` | Lista tarefas | `curl http://localhost:3001/api/tasks` |
| `GET` | `/api/competitors` | Lista concorrentes | `curl http://localhost:3001/api/competitors` |
| `POST` | `/api/tasks` | Criar tarefa | Ver [Exemplo 1](#exemplo-1-criar-tarefa-via-api) |
| `POST` | `/api/tasks/bulk` | Execucao em massa | Ver [Exemplo 2](#exemplo-2-executor-em-massa) |
| `POST` | `/api/tasks/schedule` | Agendar tarefa | Ver [Exemplo 3](#exemplo-3-agendar-tarefa-recorrente) |
| `GET` | `/api/tasks/scheduled` | Tarefas agendadas | `curl http://localhost:3001/api/tasks/scheduled` |
| `GET` | `/api/tasks/batches` | Lotes em massa | `curl http://localhost:3001/api/tasks/batches` |
| `GET` | `/api/tasks/export/:format` | Exportar dados | Ver [Exemplo 4](#exemplo-4-exportar-dados) |
| `POST` | `/api/tasks/email` | Enviar por email | `curl -X POST ...` |

---

## Estrutura do Projeto

```
tools-orbitan/
├── backend/
│   ├── src/
│   │   ├── index.js                  # Servidor Express principal
│   │   ├── database.js               # Configuracao SQLite com WAL mode
│   │   ├── ws.js                     # WebSocket server
│   │   ├── export.js                 # Export XML/CSV/JSON
│   │   ├── routes/
│   │   │   ├── tasks.js              # Rotas REST de tarefas
│   │   │   └── taskExecutor.js       # Registro de 14 agentes
│   │   └── agents/
│   │       ├── orchestrator.js       # Orquestrador de agentes
│   │       ├── tiktok-agent.js       # Gerador TikTok
│   │       ├── ml-agent.js           # Otimizador Mercado Livre
│   │       ├── shopee-agent.js       # Gerador Shopee
│   │       ├── meta-ads.js           # Meta Ads
│   │       ├── trend-researcher.js   # Pesquisador de Tendencias
│   │       ├── competitor-monitor.js # Monitor de Concorrentes
│   │       ├── roi-optimizer.js      # Otimizador ROI
│   │       ├── ab-test-generator.js  # Gerador Teste A/B
│   │       ├── ad-scorer.js          # Ad Scorer
│   │       ├── email-marketing.js    # Email Marketing
│   │       ├── whatsapp-marketing.js # WhatsApp Marketing
│   │       ├── landing-page.js       # Landing Page
│   │       └── seasonal-calendar.js  # Calendario Sazonal
│   ├── package.json
│   └── data/                         # SQLite (gerado automaticamente)
├── frontend/
│   ├── src/
│   │   ├── App.jsx                   # App principal + Sidebar organizada
│   │   ├── main.jsx                  # Entry point React
│   │   ├── index.css                 # Estilos globais + variaveis CSS
│   │   ├── services/
│   │   │   └── api.js                # Cliente API + WebSocket
│   │   └── pages/
│   │       ├── Dashboard.jsx         # Dashboard com metricas
│   │       ├── Workspace.jsx         # Workspace com categorias
│   │       ├── Ads.jsx               # Lista de anuncios
│   │       ├── Analytics.jsx         # Analytics avancado
│   │       ├── Tasks.jsx             # Historico de tarefas
│   │       ├── Competitors.jsx       # Monitor de concorrentes
│   │       ├── AdScorer.jsx          # Ad Scorer
│   │       ├── BulkExecutor.jsx      # Executor em Massa
│   │       ├── Scheduler.jsx         # Agendador
│   │       └── Export.jsx            # Export de dados
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── Dockerfile                        # Docker multi-stage
├── docker-compose.yml                # Docker Compose
├── .dockerignore                     # Docker ignore
├── .env.example                      # Exemplo de variaveis
├── .gitignore                        # Git ignore
├── README.md                         # Documentacao principal
└── USAGE.md                          # Guia de uso detalhado
```

---

## Fontes de Dados

| Agente | Fontes Verificadas |
|--------|-------------------|
| Trend Researcher | Google Autocomplete API, Google Trends API |
| Competitor Monitor | Mercado Livre, Shopee, Amazon (scraping real) |
| Shopee Agent | Shopee scraping + taxas oficiais de comissao |
| Mercado Livre Agent | ML scraping + taxas oficiais de comissao |
| TikTok Agent | TikTok Creative Center, Influencer Marketing Hub 2025 |
| ROI Optimizer | WordStream, HubSpot, Google Ads, Meta Ads benchmarks |
| Email Marketing | Mailchimp, Klaviyo, Campaign Monitor benchmarks |
| WhatsApp Marketing | Twilio, Zenvia, WhatsApp Business API |
| Meta Ads | Meta Ads Report, WordStream, Hootsuite 2025 |
| Ad Scorer | Benchmarks especificos por plataforma |
| A/B Test Generator | Optimizely, Baymard Institute, Unbounce |
| Landing Page | Unbounce, HubSpot, Google PageSpeed |
| Seasonal Calendar | Navegg/ABcomm, SBVS, ABIAS (faturamento real) |

---

## Licenca

MIT License — desenvolvida pela **Noctus Group**.

---

<p align="center">
  <sub>© 2025 Noctus Group. Todos os direitos reservados.</sub>
</p>

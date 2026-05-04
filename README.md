# Tools Orbitan

> Plataforma Inteligente de Marketing Digital com 14 Agentes de IA Especializados

[![Node.js](https://img.shields.io/badge/Node.js-20+-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://reactjs.org/)
[![Docker](https://img.shields.io/badge/Docker-Ready-blue.svg)](https://www.docker.com/)
[![Coolify](https://img.shields.io/badge/Coolify-Deploy-7ec850.svg)](https://coolify.io/)

---

## Visao Geral

Tools Orbitan e uma plataforma completa de marketing digital que utiliza **14 agentes de IA especializados** para gerar anuncios otimizados, analisar concorrentes, calcular ROI e gerenciar campanhas em multiplas plataformas.

Todos os dados e benchmarks sao **100% reais**, obtidos de:
- Google Autocomplete API e Google Trends (tendencias em tempo real)
- Scraping de Mercado Livre, Shopee e Amazon (precos reais)
- Benchmarks verificados de WordStream, HubSpot, Mailchimp, Twilio
- TikTok Creative Center, Meta Ads Report, Navegg/ABcomm

## Funcionalidades

### 14 Agentes Especializados

| Agente | Funcao | Dados Reais |
|--------|--------|-------------|
| **Orquestrador** | Coordena todos os 13 agentes em pipeline inteligente | Multi-agente |
| **Gerador TikTok** | Scripts virais, hashtags estrategicas, guia de producao | TikTok Creative Center |
| **Otimizador ML** | Titulos SEO, descricoes profissionais, estrategia de preco | Mercado Livre scraping |
| **Gerador Shopee** | Anuncios completos, bundles, flash sales, keywords | Shopee scraping |
| **Meta Ads** | Anuncios otimizados para Facebook e Instagram | Meta Ads Report |
| **Pesquisador Tendencias** | Keywords, tendencias, oportunidades de mercado | Google Autocomplete |
| **Monitor Concorrentes** | Analise de precos, produtos, pontos fortes/fracos | ML, Shopee, Amazon |
| **Otimizador ROI** | Calculo de ROI, projecoes, alocacao de orcamento | 7 plataformas |
| **Gerador Teste A/B** | Testes para titulos, imagens, precos, CTAs | Baymard, Unbounce |
| **Ad Scorer** | Nota 0-100 com melhorias especificas | Benchmarks por plataforma |
| **Email Marketing** | Campanhas com sequencias e templates | Mailchimp, Klaviyo |
| **WhatsApp Marketing** | Mensagens e estrategias de vendas | Twilio, WhatsApp API |
| **Landing Page** | Estrutura e copywriting para paginas de venda | Google PageSpeed |
| **Calendario Sazonal** | Campanhas e datas comerciais do ano | Navegg/ABcomm, SBVS |

### Recursos da Plataforma

- **Dashboard** com metricas em tempo real, distribuicao por plataforma e atividade recente
- **Workspace** com interface organizada por categorias (Orquestracao, Marketplaces, Redes Sociais, Pesquisa, Otimizacao, Canais, Planejamento)
- **Executor em Massa** para gerar anuncios para multiplos produtos simultaneamente
- **Agendador de Tarefas** com recorrencia (diario, semanal, mensal)
- **Ad Scorer** com nota 0-100, breakdown por categoria, checklist e melhorias
- **Monitor de Concorrentes** com analise de precos em tempo real
- **Export** em XML, CSV ou JSON + envio por email
- **Analytics** com taxas de sucesso, distribuicao e metricas detalhadas
- **WebSocket** para atualizacoes em tempo real
- **SQLite** para persistencia de dados

### Orquestrador de Agentes

O Orquestrador coordena todos os 13 agentes em um pipeline inteligente:

- **Modo Completo**: Todos os 13 agentes em sequencia logica
- **Modo Rapido**: Top 5 agentes (Trends, ROI, TikTok, Meta, Ad Scorer)
- **Modo Marketplace**: Foco em ML + Shopee (5 agentes)
- **Modo Redes Sociais**: TikTok + Meta + WhatsApp (5 agentes)

O orquestrador detecta automaticamente o nicho do produto, enriquece dados entre agentes e gera uma analise completa com forcas, fracassos e recomendacoes prioritarias.

## Tecnologias

**Backend:**
- Node.js 20+ com Express
- better-sqlite3 (SQLite com WAL mode)
- WebSocket (ws) para comunicacao em tempo real
- Cheerio + Axios para scraping

**Frontend:**
- React 18 com Vite
- React Router para navegacao
- CSS moderno com variaveis e animacoes

**Deploy:**
- Docker multi-stage (Node 20 Alpine)
- docker-compose com volumes persistentes
- Health check integrado
- Pronto para Coolify

## Deploy no Coolify

### Metodo 1: Git Repository (Recomendado)

1. Faça push deste repositorio para o GitHub
2. No Coolify, clique em **Add New Resource**
3. Selecione **Git Repository** e cole a URL do repositorio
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

## Desenvolvimento Local

### Requisitos

- Node.js 20+
- npm

### Instalaçao

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install

# Build do frontend
cd ../frontend
npm run build
```

### Execucao

```bash
# Backend
cd backend
npm run dev

# Ou com porta limpa
cd backend
npm run dev:clean

# Frontend (modo desenvolvimento)
cd frontend
npm run dev
```

### Acesso

- **Frontend**: `http://localhost:3001` (producao) ou `http://localhost:3000` (dev)
- **API**: `http://localhost:3001/api/*`
- **WebSocket**: `ws://localhost:3001/ws`

## API Endpoints

| Metodo | Endpoint | Descricao |
|--------|----------|-----------|
| `GET` | `/health` | Health check |
| `GET` | `/api/stats` | Estatisticas gerais |
| `GET` | `/api/agents` | Lista todos os agentes |
| `GET` | `/api/ads` | Lista todos os anuncios |
| `GET` | `/api/tasks` | Lista todas as tarefas |
| `GET` | `/api/competitors` | Lista concorrentes monitorados |
| `POST` | `/api/tasks` | Criar tarefa (executar agente) |
| `POST` | `/api/tasks/bulk` | Execucao em massa |
| `POST` | `/api/tasks/schedule` | Agendar tarefa |
| `GET` | `/api/tasks/scheduled` | Tarefas agendadas |
| `GET` | `/api/tasks/batches` | Lotes em massa |
| `GET` | `/api/tasks/export/:format` | Exportar dados (xml/csv/json) |
| `POST` | `/api/tasks/email` | Enviar export por email |

## Estrutura do Projeto

```
tools-orbitan/
├── backend/
│   ├── src/
│   │   ├── index.js              # Servidor Express principal
│   │   ├── database.js           # Configuraçao SQLite
│   │   ├── ws.js                 # WebSocket
│   │   ├── export.js             # Export XML/CSV/JSON
│   │   ├── routes/
│   │   │   ├── tasks.js          # Rotas de tarefas
│   │   │   └── taskExecutor.js   # Registro de agentes
│   │   └── agents/
│   │       ├── orchestrator.js   # Orquestrador de agentes
│   │       ├── tiktok-agent.js   # Gerador TikTok
│   │       ├── ml-agent.js       # Otimizador ML
│   │       ├── shopee-agent.js   # Gerador Shopee
│   │       ├── meta-ads.js       # Meta Ads
│   │       ├── trend-researcher.js # Pesquisador
│   │       ├── competitor-monitor.js # Monitor
│   │       ├── roi-optimizer.js  # ROI
│   │       ├── ab-test-generator.js # A/B
│   │       ├── ad-scorer.js      # Ad Scorer
│   │       ├── email-marketing.js # Email
│   │       ├── whatsapp-marketing.js # WhatsApp
│   │       ├── landing-page.js   # Landing Page
│   │       └── seasonal-calendar.js # Sazonal
│   ├── package.json
│   └── data/                     # SQLite (gerado)
├── frontend/
│   ├── src/
│   │   ├── App.jsx               # App principal + Sidebar
│   │   ├── main.jsx              # Entry point
│   │   ├── index.css             # Estilos globais
│   │   ├── services/
│   │   │   └── api.js            # Cliente API + WebSocket
│   │   └── pages/
│   │       ├── Dashboard.jsx     # Dashboard
│   │       ├── Workspace.jsx     # Workspace (agentes)
│   │       ├── Ads.jsx           # Anuncios
│   │       ├── Analytics.jsx     # Analytics
│   │       ├── Tasks.jsx         # Tarefas
│   │       ├── Competitors.jsx   # Concorrentes
│   │       ├── AdScorer.jsx      # Ad Scorer
│   │       ├── BulkExecutor.jsx  # Executor em Massa
│   │       ├── Scheduler.jsx     # Agendador
│   │       └── Export.jsx        # Export
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── Dockerfile                    # Docker multi-stage
├── docker-compose.yml            # Docker Compose
├── .dockerignore                 # Docker ignore
├── .env.example                  # Exemplo de env
├── .gitignore                    # Git ignore
└── README.md                     # Este arquivo
```

## Fontes de Dados

| Agente | Fontes |
|--------|--------|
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

## Licençao

MIT

---

Feito com by **Tools Orbitan**

# Guia de Uso — Tools Orbitan
> Desenvolvido pela **Noctus Group**

## Sumario

1. [Primeiros Passos](#1-primeiros-passos)
2. [Dashboard](#2-dashboard)
3. [Workspace - Gerar Anuncios](#3-workspace---gerar-anuncios)
4. [Orquestrador de Agentes](#4-orquestrador-de-agentes)
5. [Agentes Individuais](#5-agentes-individuais)
6. [Ad Scorer](#6-ad-scorer)
7. [Executor em Massa](#7-executor-em-massa)
8. [Agendador de Tarefas](#8-agendador-de-tarefas)
9. [Monitor de Concorrentes](#9-monitor-de-concorrentes)
10. [Anuncios](#10-anuncios)
11. [Analytics](#11-analytics)
12. [Tarefas](#12-tarefas)
13. [Exportar Dados](#13-exportar-dados)

---

## 1. Primeiros Passos

### Acessando a Plataforma

Apos o deploy, acesse `http://seu-dominio:3001`. A plataforma abre no Dashboard com visao geral de todas as metricas.

### Sidebar

A barra lateral esquerda esta organizada em 3 seccoes:

- **Principal**: Dashboard, Workspace, Anuncios
- **Ferramentas**: Ad Scorer, Executor em Massa, Concorrentes
- **Gerenciamento**: Analytics, Tarefas, Agendador, Exportar

O indicador de status no rodape mostra se o sistema esta **Online** (verde) ou **Desconectado** (vermelho).

---

## 2. Dashboard

O Dashboard e a pagina inicial com visao geral da plataforma.

### Metricas Principais

| Card | Descricao |
|------|-----------|
| Anuncios Gerados | Total de anuncios criados por todos os agentes |
| Tarefas Executadas | Total de tarefas, com contador de concluidas |
| Agentes Ativos | Numero de agentes disponiveis (14) |
| Tarefas Pendentes | Tarefas aguardando execucao |

### Acoes Rapidas

Cards clicaveis para acesso direto as funcoes mais usadas:
- Orquestrador, TikTok, Mercado Livre, Shopee, Ad Scorer, Executor em Massa

### Graficos

- **Anuncios por Plataforma**: Barras de progresso com distribuicao
- **Atividade Recente**: Ultimas 6 tarefas com status
- **Anuncios Recentes**: Tabela com os 5 anuncios mais recentes

---

## 3. Workspace - Gerar Anuncios

O Workspace e onde voce gera anuncios usando os agentes.

### Interface com Abas

1. **Abas Agentes**: Mostra todos os agentes organizados por categoria
2. **Abas Formulario**: Preenche os dados do agente selecionado
3. **Abas Resultado**: Visualiza o resultado gerado

### Categorias de Agentes

| Categoria | Agentes |
|-----------|---------|
| 🎯 Orquestracao | Orquestrador |
| 🛒 Marketplaces | Mercado Livre, Shopee |
| 📱 Redes Sociais | TikTok, Meta Ads |
| 🔍 Pesquisa | Tendencias, Concorrentes |
| ⚡ Otimizacao | ROI, Teste A/B, Ad Scorer |
| 📣 Canais Diretos | Email, WhatsApp |
| 📅 Planejamento | Calendario Sazonal, Landing Page |

### Campos Comuns

Todos os agentes (exceto Ad Scorer) pedem:
- **Nome do Produto** (obrigatorio): Nome do produto para gerar anuncios

---

## 4. Orquestrador de Agentes

O Orquestrador e o recurso mais poderoso da plataforma. Ele coordena todos os 13 agentes em um pipeline inteligente.

### Como Usar

1. Acesse **Workspace** e clique no card **Orquestrador** (com badge "Recomendado")
2. Preencha os campos:
   - **Nome do Produto**: Nome do seu produto
   - **Nicho/Segmento**: Categoria do produto (ex: Tecnologia, Moda, Beleza)
   - **Preco de Venda**: Quanto voce vai cobrar
   - **Custo do Produto**: Quanto custa para voce
   - **Investimento em Ads**: Quanto vai investir em anuncios
   - **Objetivo Principal**: Vendas, Trafego, Engajamento ou Branding

3. Escolha o **Modo de Execucao**:

| Modo | Agentes | Tempo | Ideal Para |
|------|---------|-------|------------|
| Completo | 13 agentes | ~60s | Analise completa do produto |
| Rapido | 5 agentes | ~20s | Resultado rapido |
| Marketplace | 5 agentes | ~20s | Vender em ML + Shopee |
| Redes Sociais | 5 agentes | ~20s | Divulgar nas redes |

4. Clique em **Executar**

### Resultado do Orquestrador

O resultado inclui:
- **Resumo Executivo**: Visao geral da analise
- **Resultados por Agente**: Resumo do que cada agente gerou
- **Forcas**: Pontos positivos identificados
- **Recomendacoes Prioritarias**: Acoes com maior impacto
- **Pipeline Recomendado**: Ordem ideal de execucao para futuras campanhas

### Exemplo Pratico

```
Produto: Fone Bluetooth TWS Pro
Nicho: Tecnologia
Preco: R$ 99.90
Custo: R$ 40.00
Investimento: R$ 1.000
Modo: Rapido

Resultado esperado em ~20s:
✅ Trends: 50+ keywords reais do Google
✅ ROI: Calculo de margem, ROI e ROAS
✅ TikTok: Script viral com hashtags reais
✅ Meta Ads: 4 anuncios com benchmarks
✅ Ad Scorer: Nota geral dos anuncios
```

---

## 5. Agentes Individuais

### Gerador TikTok
- **Para que serve**: Criar scripts virais para TikTok
- **Campos**: Produto, Publico Alvo, Preco, Objetivo, Caracteristicas
- **Gera**: Roteiro com ganchos, hashtags reais (TikTok Creative Center), estrategia de postagem, guia visual

### Otimizador Mercado Livre
- **Para que serve**: Otimizar anuncios no Mercado Livre
- **Campos**: Produto, Categoria, Condicao, Preco, Custo, Estoque
- **Gera**: Titulo SEO, descricao profissional, keywords, estrategia de preco, guia de fotos

### Gerador Shopee
- **Para que serve**: Criar anuncios completos na Shopee
- **Campos**: Produto, Preco, Custo, Categoria, Estoque
- **Gera**: Titulo otimizado, descricao, keywords, promocoes, bundles

### Meta Ads
- **Para que serve**: Criar anuncios para Facebook e Instagram
- **Campos**: Produto, Preco, Objetivo, Publico Alvo
- **Gera**: 4 anuncios variados com copy, headlines, CTAs e benchmarks reais de CPC/CTR

### Pesquisador de Tendencias
- **Para que serve**: Descobrir keywords e tendencias de mercado
- **Campos**: Produto, Nicho, Mercado (Brasil/Latam/Global)
- **Gera**: Keywords do Google Autocomplete (tempo real), oportunidades, sazonalidade

### Monitor de Concorrentes
- **Para que serve**: Analisar concorrentes em tempo real
- **Campos**: Produto, URLs dos concorrentes, Nicho
- **Gera**: Lista de concorrentes, analise de precos, pontos fortes e fracos

### Otimizador ROI
- **Para que serve**: Calcular retorno sobre investimento
- **Campos**: Produto, Preco, Custo, Investimento em Ads, Plataforma
- **Gera**: Margem unitaria, ROI, ROAS, projecoes de lucro, alocacao de orcamento

### Gerador Teste A/B
- **Para que serve**: Criar testes para otimizar conversao
- **Campos**: Produto, Plataforma, Objetivo, Preco
- **Gera**: 4 testes A/B com variacoes de titulo, imagem, preco e CTA

### Email Marketing
- **Para que serve**: Criar campanhas de email
- **Campos**: Produto, Preco, Tipo (Promocional/Boas-vindas/Reativacao), Publico
- **Gera**: Assunto, corpo do email, sequencia, benchmarks de open rate

### WhatsApp Marketing
- **Para que serve**: Criar mensagens para WhatsApp
- **Campos**: Produto, Preco, Tipo (Vendas/Pos-venda/Reativacao), Publico
- **Gera**: 5 mensagens com estrategias, benchmarks (98% open rate)

### Landing Page
- **Para que serve**: Estruturar pagina de venda
- **Campos**: Produto, Preco, Beneficios
- **Gera**: Estrutura com 7 secoes, copywriting, checklist de otimizacao

### Calendario Sazonal
- **Para que serve**: Planejar campanhas por datas comerciais
- **Campos**: Produto, Nicho
- **Gera**: Calendario com datas, faturamento esperado por mes, dicas de campanha

---

## 6. Ad Scorer

O Ad Scorer analisa a qualidade dos seus anuncios e da uma nota de 0 a 100.

### Como Usar

1. Acesse **Ad Scorer** na sidebar
2. Preencha:
   - **Nome do Produto** (opcional)
   - **Titulo do Anuncio** (obrigatorio)
   - **Descricao** (obrigatorio)
   - **URL da Imagem** (opcional)
   - **URL do Video** (opcional)
   - **Plataforma** (opcional - TikTok, ML, Shopee, etc)
   - **Preco** (opcional)
3. Clique em **Analisar Anuncio**

### Resultado

- **Nota Geral**: 0-100 com classificacao (S+, A, B, C, D, F)
- **Detalhamento**: Nota por categoria (Titulo, Descricao, Midia, Urgencia, Prova Social, CTA, Precificacao, Emocao, SEO)
- **Checklist**: Itens pass/fail para cada criterio
- **Melhorias Sugeridas**: Acoes especificas para melhorar cada area

---

## 7. Executor em Massa

Gere anuncios para multiplos produtos com multiplos agentes de uma vez.

### Como Usar

1. Acesse **Executor em Massa** na sidebar
2. **Lista de Produtos**: Um produto por linha
   ```
   Fone Bluetooth TWS Pro | 89.90 | 35 | Jovens 18-25 | Eletronicos
   Smartwatch Fitness | 199.90 | 80 | Adultos 25-40 | Eletronicos
   Camiseta Dry Fit | 49.90 | 15 | Esportistas | Moda
   ```
   Formato: `Produto | Preco | Custo | Publico | Categoria`

3. **Selecionar Agentes**: Marque os agentes que deseja executar
4. **Nome do Lote** (opcional): Nome para identificar o lote
5. **Agendar** (opcional): Data/hora para execucao futura
6. Clique em **Executar**

### Monitoramento

Apos executar, acompanhe o progresso na tabela **Lotes Recentes**:
- Nome do lote
- Total de tarefas
- Concluidas
- Barra de progresso com percentual
- Status (Pendente, Executando, Concluido)

---

## 8. Agendador de Tarefas

Agende tarefas para serem executadas automaticamente.

### Como Usar

1. Acesse **Agendador** na sidebar
2. Selecione o **Agente**
3. Preencha os dados (Produto, Preco, Custo, Publico)
4. Escolha **Data e Hora**
5. Escolha **Recorrencia**:
   - Sem recorrencia (executa uma vez)
   - Diario
   - Semanal
   - Mensal
6. Clique em **Agendar Tarefa**

### Lista de Tarefas Agendadas

Mostra todas as tarefas agendadas com:
- Agente e icone
- Data/hora programada
- Recorrencia (se aplicavel)
- Produto
- Status (Agendada, Executando, Concluida, Falhou)

---

## 9. Monitor de Concorrentes

Monitore precos e produtos dos seus concorrentes.

### Como Usar

1. Acesse **Concorrentes** na sidebar
2. Preencha:
   - **URL do Concorrente**: Link da pagina do produto
   - **Produto para Comparacao**: Nome do produto similar
3. Clique em **Analisar Concorrente**

### Resultado

- **Produtos Encontrados**: Lista de produtos similares com precos
- **Analise de Precos**: Media, menor, maior e total de itens
- **Pontos Fortes**: O que o concorrente faz bem
- **Pontos Fracos**: Onde o concorrente pode melhorar

---

## 10. Anuncios

Visualize todos os anuncios gerados.

### Recursos

- **Busca**: Filtre por nome do produto ou plataforma
- **Filtros por Plataforma**: Botoes para filtrar por plataforma
- **Tabela**: Colunas com Plataforma, Produto, Titulo, Conteudo, Data
- **Expandir**: Clique em uma linha para ver detalhes completos
- **Novo Anuncio**: Botao para ir ao Workspace

---

## 11. Analytics

Metricas e desempenho detalhado da plataforma.

### Cards de Metricas

- Total de Anuncios
- Tarefas Concluidas
- Taxa de Sucesso (percentual)
- Agentes Ativos

### Graficos

- **Distribuicao por Plataforma**: Barras de progresso com contagem e percentual
- **Status das Tarefas**: Concluidas, Pendentes, Em Execucao
- **Taxa de Sucesso**: Barra de progresso com coloracao automatica

### Tabela

- Anuncios recentes com plataforma, titulo e data

---

## 12. Tarefas

Historico completo de todas as tarefas executadas.

### Filtros

- Todas, Concluidas, Executando, Falhas, Pendentes
- Botao de atualizar

### Tabela

| Coluna | Descricao |
|--------|-----------|
| ID | Numero da tarefa |
| Agente | Nome do agente com icone |
| Input | Produto analisado |
| Status | Badge colorido |
| Criado em | Data/hora |
| Duracao | Tempo de execucao |

---

## 13. Exportar Dados

Exporte todos os anuncios gerados.

### Download Direto

1. Escolha o filtro de plataforma (Todas ou especifica)
2. Clique no botao do formato desejado:
   - **XML**: Padrao universal para integracao
   - **CSV**: Abre no Excel
   - **JSON**: Para desenvolvedores

### Enviar por Email

1. Preencha o email
2. Escolha o formato
3. Clique em **Enviar por Email**
   *(Requer configuracao SMTP no `.env`)*

---

## Dicas de Uso

1. **Comece pelo Orquestrador**: Ele executa todos os agentes e da uma visao completa
2. **Use o modo Rapido**: Para resultado em ~20s com os 5 agentes mais impactantes
3. **Executor em Massa**: Ideal para quem tem catalogo de produtos
4. **Ad Scorer**: Use antes de publicar qualquer anuncio
5. **Agendador**: Agende tarefas recorrentes para atualizacoes automaticas
6. **Export**: Exporte regularmente para backup dos anuncios gerados

import Database from 'better-sqlite3';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataDir = join(__dirname, '../data');

// Ensure data directory exists
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = join(dataDir, 'ads.db');

// Open database with error handling
let db;
try {
  db = new Database(dbPath, {
    verbose: process.env.NODE_ENV === 'development' ? console.log : null,
  });
} catch (err) {
  console.error('Failed to open database:', err.message);
  process.exit(1);
}

// Optimize SQLite for performance and reliability
db.pragma('journal_mode = WAL'); // Write-Ahead Logging for better performance
db.pragma('foreign_keys = ON'); // Enforce foreign key constraints
db.pragma('synchronous = NORMAL'); // Balance between performance and safety
db.pragma('cache_size = -64000'); // 64MB cache
db.pragma('temp_store = MEMORY'); // Temp tables in memory

export function initDB() {
  try {
    db.exec(`
      CREATE TABLE IF NOT EXISTS agents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        type TEXT NOT NULL UNIQUE,
        description TEXT,
        status TEXT DEFAULT 'active',
        created_at TEXT DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        agent_id INTEGER,
        agent_type TEXT NOT NULL,
        input TEXT NOT NULL,
        status TEXT DEFAULT 'pending',
        created_at TEXT DEFAULT (datetime('now')),
        completed_at TEXT,
        FOREIGN KEY (agent_id) REFERENCES agents(id)
      );

      CREATE TABLE IF NOT EXISTS scheduled_tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        agent_type TEXT NOT NULL,
        input TEXT NOT NULL,
        schedule_type TEXT NOT NULL,
        scheduled_time TEXT NOT NULL,
        recurrence TEXT DEFAULT 'none',
        status TEXT DEFAULT 'scheduled',
        created_at TEXT DEFAULT (datetime('now')),
        executed_at TEXT
      );

      CREATE TABLE IF NOT EXISTS ads (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        task_id INTEGER,
        agent_id INTEGER,
        platform TEXT NOT NULL,
        product TEXT NOT NULL,
        title TEXT,
        description TEXT,
        script TEXT,
        hashtags TEXT,
        keywords TEXT,
        pricing TEXT,
        visual_guide TEXT,
        strategy TEXT,
        created_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (task_id) REFERENCES tasks(id)
      );

      CREATE TABLE IF NOT EXISTS competitors (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        platform TEXT,
        url TEXT,
        products TEXT,
        prices TEXT,
        last_checked TEXT,
        created_at TEXT DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS task_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        task_id INTEGER,
        message TEXT NOT NULL,
        created_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (task_id) REFERENCES tasks(id)
      );

      CREATE TABLE IF NOT EXISTS bulk_batches (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        total_tasks INTEGER DEFAULT 0,
        completed_tasks INTEGER DEFAULT 0,
        status TEXT DEFAULT 'pending',
        created_at TEXT DEFAULT (datetime('now')),
        completed_at TEXT
      );

      -- Seed agents (only if table is empty)
      INSERT OR IGNORE INTO agents (name, type, description) VALUES
        ('Gerador TikTok', 'tiktok', 'Scripts virais com ganchos, hashtags e estrategia de postagem'),
        ('Otimizador Mercado Livre', 'mercadolivre', 'Titulos SEO, descricoes profissionais e keywords'),
        ('Gerador Shopee', 'shopee', 'Anuncios completos com bundles, flash sales e keywords'),
        ('Pesquisador de Tendencias', 'trends', 'Analise de keywords, oportunidades e sazonalidade'),
        ('Monitor de Concorrentes', 'competitors', 'Analise de precos e produtos de concorrentes'),
        ('Otimizador ROI', 'roi', 'Calculo de ROI, projecoes e alocacao de orcamento'),
        ('Gerador Teste A/B', 'abtest', 'Testes A/B para titulos, imagens, precos e CTAs'),
        ('Ad Scorer', 'adscorer', 'Nota 0-100 para anuncios baseado em criterios de mercado'),
        ('Email Marketing', 'email', 'Campanhas de email com sequencias e templates'),
        ('WhatsApp Marketing', 'whatsapp', 'Mensagens e estrategias de vendas pelo WhatsApp'),
        ('Meta Ads', 'metaads', 'Anuncios otimizados para Facebook e Instagram'),
        ('Landing Page', 'landingpage', 'Estrutura e copywriting para paginas de venda'),
        ('Calendario Sazonal', 'seasonal', 'Calendario de campanhas e datas comerciais'),
        ('Orquestrador de Agentes', 'orchestrator', 'Coordena todos os 13 agentes em pipeline inteligente');
    `);

    console.log('Database initialized successfully');
  } catch (err) {
    console.error('Database initialization error:', err.message);
    throw err;
  }
}

// Close database on process exit
process.on('exit', () => {
  try {
    db.close();
  } catch (e) {}
});

export default db;
export { db };

import TikTokAgent from '../agents/tiktok-agent.js';
import MercadoLivreAgent from '../agents/ml-agent.js';
import ShopeeAgent from '../agents/shopee-agent.js';
import TrendResearcher from '../agents/trend-researcher.js';
import CompetitorMonitor from '../agents/competitor-monitor.js';
import ROIOptimizer from '../agents/roi-optimizer.js';
import ABTestGenerator from '../agents/ab-test-generator.js';
import AdScorer from '../agents/ad-scorer.js';
import EmailMarketing from '../agents/email-marketing.js';
import WhatsAppMarketing from '../agents/whatsapp-marketing.js';
import MetaAdsGenerator from '../agents/meta-ads.js';
import LandingPageGenerator from '../agents/landing-page.js';
import SeasonalCalendar from '../agents/seasonal-calendar.js';
import AgentOrchestrator from '../agents/orchestrator.js';

export default {
  orchestrator: new AgentOrchestrator(),
  tiktok: new TikTokAgent(),
  mercadolivre: new MercadoLivreAgent(),
  shopee: new ShopeeAgent(),
  trends: new TrendResearcher(),
  competitors: new CompetitorMonitor(),
  roi: new ROIOptimizer(),
  abtest: new ABTestGenerator(),
  adscorer: new AdScorer(),
  email: new EmailMarketing(),
  whatsapp: new WhatsAppMarketing(),
  metaads: new MetaAdsGenerator(),
  landingpage: new LandingPageGenerator(),
  seasonal: new SeasonalCalendar(),
};

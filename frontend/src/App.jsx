import { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Workspace from './pages/Workspace';
import Ads from './pages/Ads';
import Analytics from './pages/Analytics';
import Tasks from './pages/Tasks';
import Competitors from './pages/Competitors';
import AdScorer from './pages/AdScorer';
import BulkExecutor from './pages/BulkExecutor';
import Scheduler from './pages/Scheduler';
import Export from './pages/Export';

const navSections = [
  {
    label: 'Principal',
    items: [
      { path: '/', label: 'Dashboard', icon: '📊' },
      { path: '/workspace', label: 'Workspace', icon: '⚡' },
      { path: '/ads', label: 'Anuncios', icon: '📝' },
    ],
  },
  {
    label: 'Ferramentas',
    items: [
      { path: '/ad-scorer', label: 'Ad Scorer', icon: '⭐' },
      { path: '/bulk', label: 'Executor em Massa', icon: '🔄' },
      { path: '/competitors', label: 'Concorrentes', icon: '🔍' },
    ],
  },
  {
    label: 'Gerenciamento',
    items: [
      { path: '/analytics', label: 'Analytics', icon: '📈' },
      { path: '/tasks', label: 'Tarefas', icon: '📋' },
      { path: '/scheduler', label: 'Agendador', icon: '📅' },
      { path: '/export', label: 'Exportar', icon: '📤' },
    ],
  },
];

export default function App() {
  const location = useLocation();
  const [isConnected, setIsConnected] = useState(true);

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const res = await fetch('/health');
        setIsConnected(res.ok);
      } catch {
        setIsConnected(false);
      }
    };

    checkHealth();
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon">⚡</div>
          <div>
            <div className="logo-text">Tools Orbitan</div>
            <div className="logo-subtitle">Marketing Inteligente</div>
          </div>
        </div>

        <div className="sidebar-nav">
          {navSections.map((section, idx) => (
            <div key={idx} className="nav-section">
              <div className="nav-section-label">{section.label}</div>
              {section.items.map(item => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span className="nav-label">{item.label}</span>
                </Link>
              ))}
            </div>
          ))}
        </div>

        <div className="sidebar-footer">
          <div className="status-indicator">
            <span className={`status-dot ${isConnected ? 'online' : 'offline'}`} style={{
              background: isConnected ? 'var(--success)' : 'var(--error)',
              boxShadow: isConnected ? '0 0 8px rgba(74, 222, 128, 0.4)' : '0 0 8px rgba(248, 113, 113, 0.4)',
            }} />
            <span>{isConnected ? 'Sistema Online' : 'Desconectado'}</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/workspace" element={<Workspace />} />
          <Route path="/ad-scorer" element={<AdScorer />} />
          <Route path="/bulk" element={<BulkExecutor />} />
          <Route path="/scheduler" element={<Scheduler />} />
          <Route path="/ads" element={<Ads />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/competitors" element={<Competitors />} />
          <Route path="/export" element={<Export />} />
        </Routes>
      </main>
    </div>
  );
}

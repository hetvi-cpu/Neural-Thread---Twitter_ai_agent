import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { RefreshCw, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

const pageTitles = {
  '/':          { title: 'COMMAND CENTER',   sub: 'Overview & quick actions' },
  '/trends':    { title: 'TRENDING TOPICS',  sub: 'Real-time tech & gaming trends' },
  '/generator': { title: 'THREAD GENERATOR', sub: 'AI-powered viral content' },
  '/images':    { title: 'IMAGE GENERATOR',  sub: 'Social media visuals' },
  '/history':   { title: 'CONTENT HISTORY',  sub: 'Past threads & performance' },
  '/analytics': { title: 'ANALYTICS',        sub: 'Performance insights' },
};

export default function Header() {
  const location = useLocation();
  const { loadTrends, loadHealth, trendsLoading, lastFetch } = useApp();
  const page = pageTitles[location.pathname] || { title: 'ThreadAI Studio', sub: '' };

  useEffect(() => {
    loadHealth();
  }, []);

  const lastFetchStr = lastFetch
    ? new Date(lastFetch).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : 'Never';

  return (
    <header
      className="flex items-center justify-between px-6 py-4 border-b flex-shrink-0"
      style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}
    >
      <div>
        <h1
          className="text-lg font-bold tracking-widest"
          style={{ fontFamily: 'Orbitron, monospace', color: 'var(--text-primary)' }}
        >
          {page.title}
        </h1>
        <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{page.sub}</p>
      </div>

      <div className="flex items-center gap-4">
        {lastFetch && (
          <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>
            <Clock size={12} />
            <span>Last fetch: {lastFetchStr}</span>
          </div>
        )}
        <button
          onClick={() => loadTrends(true)}
          disabled={trendsLoading}
          className="btn-secondary flex items-center gap-2 text-xs"
        >
          <RefreshCw size={13} className={trendsLoading ? 'animate-spin' : ''} />
          {trendsLoading ? 'Fetching...' : 'Refresh Trends'}
        </button>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg"
          style={{ background: 'rgba(0,255,136,0.05)', border: '1px solid rgba(0,255,136,0.15)' }}>
          <div className="status-dot status-online animate-pulse-green" />
          <span className="text-xs font-semibold" style={{ color: '#00ff88', fontFamily: 'Orbitron, monospace' }}>
            LIVE
          </span>
        </div>
      </div>
    </header>
  );
}

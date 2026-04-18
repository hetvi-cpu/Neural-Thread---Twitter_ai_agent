import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, Sparkles, Image, BarChart3, Zap, ArrowRight, Clock, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { getAnalytics } from '../api/client.js';

function StatCard({ label, value, icon: Icon, accent, sub }) {
  const colors = {
    green:  { text: '#00ff88', bg: 'rgba(0,255,136,0.08)',  border: 'rgba(0,255,136,0.2)'  },
    blue:   { text: '#00b4ff', bg: 'rgba(0,180,255,0.08)',  border: 'rgba(0,180,255,0.2)'  },
    purple: { text: '#b44fff', bg: 'rgba(180,79,255,0.08)', border: 'rgba(180,79,255,0.2)' },
    yellow: { text: '#ffdd00', bg: 'rgba(255,221,0,0.08)',  border: 'rgba(255,221,0,0.2)'  },
  };
  const c = colors[accent] || colors.green;
  return (
    <div className="card p-5 animate-slide-up" style={{ border: `1px solid ${c.border}`, background: c.bg }}>
      <div className="flex items-start justify-between mb-3">
        <div className="p-2 rounded-lg" style={{ background: 'rgba(0,0,0,0.3)' }}>
          <Icon size={18} style={{ color: c.text }} />
        </div>
        <span className="text-2xl font-bold" style={{ color: c.text, fontFamily: 'Orbitron, monospace' }}>
          {value}
        </span>
      </div>
      <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{label}</div>
      {sub && <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{sub}</div>}
    </div>
  );
}

function QuickAction({ label, desc, icon: Icon, to, accent }) {
  const navigate = useNavigate();
  const colors = {
    green:  { text: '#00ff88', border: 'rgba(0,255,136,0.25)',  hoverBorder: 'rgba(0,255,136,0.5)'  },
    blue:   { text: '#00b4ff', border: 'rgba(0,180,255,0.25)',  hoverBorder: 'rgba(0,180,255,0.5)'  },
    purple: { text: '#b44fff', border: 'rgba(180,79,255,0.25)', hoverBorder: 'rgba(180,79,255,0.5)' },
  };
  const c = colors[accent] || colors.green;
  return (
    <button
      onClick={() => navigate(to)}
      className="card p-4 text-left w-full group transition-all duration-200 hover:scale-[1.01]"
      style={{ border: `1px solid ${c.border}` }}
    >
      <div className="flex items-center justify-between mb-2">
        <Icon size={18} style={{ color: c.text }} />
        <ArrowRight size={14} style={{ color: c.text, opacity: 0.5 }} />
      </div>
      <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{label}</div>
      <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{desc}</div>
    </button>
  );
}

export default function Dashboard() {
  const { trends, trendsLoading, loadTrends, lastFetch } = useApp();
  const [analytics, setAnalytics] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!trends.length) loadTrends();
    getAnalytics().then(setAnalytics).catch(() => {});
  }, []);

  const topTrends = trends.slice(0, 5);
  const viralTrends = [...trends].sort((a, b) => b.viralScore - a.viralScore).slice(0, 3);

  function scoreClass(s) {
    if (s >= 80) return 'score-viral';
    if (s >= 60) return 'score-high';
    if (s >= 40) return 'score-medium';
    return 'score-low';
  }

  function sourceClass(src = '') {
    if (src.includes('hackernews')) return 'source-hackernews';
    if (src.includes('reddit')) return 'source-reddit';
    if (src.includes('github')) return 'source-github';
    return 'source-producthunt';
  }

  function sourceLabel(src = '') {
    if (src.includes('hackernews')) return 'HN';
    if (src.includes('reddit_technology')) return 'r/tech';
    if (src.includes('reddit_programming')) return 'r/prog';
    if (src.includes('reddit_gaming')) return 'r/gaming';
    if (src.includes('github')) return 'GitHub';
    if (src.includes('producthunt')) return 'PH';
    return src;
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Welcome banner */}
      <div className="card p-6 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at top right, rgba(0,255,136,0.05) 0%, transparent 60%)' }} />
        <div className="flex items-center justify-between relative z-10">
          <div>
            <div className="text-xs font-semibold tracking-widest mb-1"
              style={{ color: '#00ff88', fontFamily: 'Orbitron, monospace' }}>
              NEURAL THREAD AI
            </div>
            <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)', fontFamily: 'Exo 2, sans-serif' }}>
              Your AI Twitter Content Agent
            </h2>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
              Generate viral threads about tech & gaming powered by Gemini + Groq AI
            </p>
          </div>
          <button onClick={() => navigate('/generator')} className="btn-neon flex items-center gap-2">
            <Zap size={14} />
            Generate Thread
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard label="Trending Topics" value={trends.length || '—'} icon={TrendingUp} accent="green" sub="Across all sources" />
        <StatCard label="Threads Created" value={analytics?.overview?.totalThreads ?? '—'} icon={Sparkles} accent="blue" sub="All time" />
        <StatCard label="Avg Viral Score" value={analytics ? `${analytics.overview.avgViralScore}` : '—'} icon={BarChart3} accent="purple" sub="Out of 100" />
        <StatCard label="Engagement Rate" value={analytics?.overview?.engagementRate || '—'} icon={Zap} accent="yellow" sub="High + medium" />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-3 gap-6">
        {/* Top Trending */}
        <div className="col-span-2 card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold tracking-wider" style={{ fontFamily: 'Orbitron, monospace', color: 'var(--text-primary)' }}>
              TOP TRENDING NOW
            </h3>
            <button onClick={() => navigate('/trends')} className="btn-secondary text-xs flex items-center gap-1">
              View All <ArrowRight size={12} />
            </button>
          </div>
          {trendsLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="spinner" />
            </div>
          ) : topTrends.length === 0 ? (
            <div className="text-center py-10" style={{ color: 'var(--text-muted)' }}>
              <TrendingUp size={32} className="mx-auto mb-2 opacity-30" />
              <p className="text-sm">Click "Refresh Trends" to load data</p>
            </div>
          ) : (
            <div className="space-y-2">
              {topTrends.map((t, i) => (
                <div key={t.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
                  onClick={() => { navigate('/generator'); }}>
                  <span className="text-lg font-bold w-6 flex-shrink-0 mt-0.5"
                    style={{ color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>{t.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`source-badge ${sourceClass(t.source)}`}>{sourceLabel(t.source)}</span>
                      <span className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>
                        {t.votes?.toLocaleString()} votes
                      </span>
                    </div>
                  </div>
                  <span className={`score-badge ${scoreClass(t.viralScore)}`}>{t.viralScore}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Quick Actions */}
          <div className="card p-5">
            <h3 className="text-xs font-bold tracking-wider mb-4" style={{ fontFamily: 'Orbitron, monospace', color: 'var(--text-muted)' }}>
              QUICK ACTIONS
            </h3>
            <div className="space-y-2">
              <QuickAction label="Generate Thread" desc="AI thread from trending topic" icon={Sparkles} to="/generator" accent="green" />
              <QuickAction label="Browse Trends" desc="All trending topics" icon={TrendingUp} to="/trends" accent="blue" />
              <QuickAction label="Create Image" desc="Twitter social media visual" icon={Image} to="/images" accent="purple" />
            </div>
          </div>

          {/* Viral Topics */}
          <div className="card p-5">
            <h3 className="text-xs font-bold tracking-wider mb-4" style={{ fontFamily: 'Orbitron, monospace', color: 'var(--text-muted)' }}>
              🔥 VIRAL POTENTIAL
            </h3>
            {viralTrends.length === 0 ? (
              <p className="text-xs text-center py-4" style={{ color: 'var(--text-muted)' }}>No trends loaded</p>
            ) : (
              <div className="space-y-3">
                {viralTrends.map(t => (
                  <div key={t.id} className="group">
                    <p className="text-xs font-medium line-clamp-2 mb-1" style={{ color: 'var(--text-primary)' }}>
                      {t.title}
                    </p>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${t.viralScore}%` }} />
                    </div>
                    <div className="flex justify-between mt-1">
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{sourceLabel(t.source)}</span>
                      <span className="text-xs font-bold" style={{ color: '#00ff88', fontFamily: 'JetBrains Mono, monospace' }}>
                        {t.viralScore}/100
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

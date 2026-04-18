import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, RefreshCw, TrendingUp, ExternalLink, Sparkles, Filter } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

const SOURCES = ['all', 'hackernews', 'reddit', 'github', 'producthunt'];
const CATEGORIES = ['all', 'tech', 'gaming', 'general'];

function scoreClass(s) {
  if (s >= 80) return 'score-viral';
  if (s >= 60) return 'score-high';
  if (s >= 40) return 'score-medium';
  return 'score-low';
}

function scoreLabel(s) {
  if (s >= 80) return 'VIRAL';
  if (s >= 60) return 'HIGH';
  if (s >= 40) return 'MED';
  return 'LOW';
}

function sourceClass(src = '') {
  if (src.includes('hackernews')) return 'source-hackernews';
  if (src.includes('reddit')) return 'source-reddit';
  if (src.includes('github')) return 'source-github';
  return 'source-producthunt';
}

function sourceLabel(src = '') {
  if (src.includes('hackernews')) return 'Hacker News';
  if (src.includes('reddit_technology')) return 'r/technology';
  if (src.includes('reddit_programming')) return 'r/programming';
  if (src.includes('reddit_gaming')) return 'r/gaming';
  if (src.includes('github')) return 'GitHub Trending';
  if (src.includes('producthunt')) return 'Product Hunt';
  return src;
}

function timeAgo(ts) {
  if (!ts) return '';
  const diff = Date.now() - new Date(ts).getTime();
  const h = Math.floor(diff / 3600000);
  const m = Math.floor(diff / 60000);
  if (h > 24) return `${Math.floor(h / 24)}d ago`;
  if (h >= 1) return `${h}h ago`;
  return `${m}m ago`;
}

export default function TrendingTopics() {
  const { trends, trendsLoading, loadTrends, setSelectedTopic } = useApp();
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('viralScore');
  const navigate = useNavigate();

  useEffect(() => { if (!trends.length) loadTrends(); }, []);

  const filtered = trends
    .filter(t => {
      if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
      if (sourceFilter !== 'all' && !t.source.includes(sourceFilter)) return false;
      if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'viralScore') return b.viralScore - a.viralScore;
      if (sortBy === 'votes') return (b.votes || 0) - (a.votes || 0);
      if (sortBy === 'recent') return new Date(b.timestamp) - new Date(a.timestamp);
      return 0;
    });

  function handleGenerate(trend) {
    setSelectedTopic(trend);
    navigate('/generator');
  }

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      {/* Controls */}
      <div className="card p-4">
        <div className="flex flex-wrap gap-3 items-center">
          {/* Search */}
          <div className="relative flex-1 min-w-48">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Search topics..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-8 pr-4 py-2 rounded-lg text-sm outline-none"
              style={{
                background: 'rgba(0,0,0,0.3)',
                border: '1px solid var(--border)',
                color: 'var(--text-primary)',
                fontFamily: 'Exo 2, sans-serif',
              }}
            />
          </div>

          {/* Source filter */}
          <div className="flex gap-1.5">
            {SOURCES.map(s => (
              <button key={s} onClick={() => setSourceFilter(s)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                style={sourceFilter === s ? {
                  background: 'rgba(0,255,136,0.15)',
                  border: '1px solid rgba(0,255,136,0.4)',
                  color: '#00ff88',
                } : {
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid transparent',
                  color: 'var(--text-muted)',
                }}>
                {s === 'all' ? 'All Sources' : s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>

          {/* Sort */}
          <select value={sortBy} onChange={e => setSortBy(e.target.value)}
            className="px-3 py-2 rounded-lg text-xs outline-none"
            style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}>
            <option value="viralScore">Sort: Viral Score</option>
            <option value="votes">Sort: Votes</option>
            <option value="recent">Sort: Recent</option>
          </select>

          <button onClick={() => loadTrends(true)} disabled={trendsLoading} className="btn-neon flex items-center gap-2">
            <RefreshCw size={13} className={trendsLoading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {/* Result count */}
      <div className="flex items-center justify-between">
        <span className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>
          Showing {filtered.length} of {trends.length} topics
        </span>
        <div className="flex gap-2">
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => setCategoryFilter(c)}
              className="px-3 py-1 rounded-full text-xs transition-all"
              style={categoryFilter === c ? {
                background: 'rgba(0,180,255,0.15)',
                border: '1px solid rgba(0,180,255,0.4)',
                color: '#00b4ff',
              } : {
                background: 'transparent',
                border: '1px solid var(--border)',
                color: 'var(--text-muted)',
              }}>
              {c === 'all' ? '🌐 All' : c === 'tech' ? '💻 Tech' : c === 'gaming' ? '🎮 Gaming' : '📰 General'}
            </button>
          ))}
        </div>
      </div>

      {/* Trends grid */}
      {trendsLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <div className="spinner" />
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Fetching trends from all sources...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-16 text-center">
          <TrendingUp size={40} className="mx-auto mb-3 opacity-20" style={{ color: 'var(--text-muted)' }} />
          <p style={{ color: 'var(--text-muted)' }}>No trends found. Try refreshing or changing filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {filtered.map((trend, i) => (
            <div key={trend.id}
              className="card p-4 flex items-start gap-4 hover:scale-[1.005] transition-all duration-200 animate-slide-up"
              style={{ animationDelay: `${i * 30}ms` }}>
              {/* Rank */}
              <div className="w-8 flex-shrink-0 text-center pt-1">
                <span className="text-sm font-bold" style={{ color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold mb-1.5 line-clamp-2" style={{ color: 'var(--text-primary)' }}>
                  {trend.title}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`source-badge ${sourceClass(trend.source)}`}>{sourceLabel(trend.source)}</span>
                  {trend.category && (
                    <span className="text-xs px-2 py-0.5 rounded"
                      style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)' }}>
                      {trend.category === 'gaming' ? '🎮' : '💻'} {trend.category}
                    </span>
                  )}
                  <span className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>
                    {timeAgo(trend.timestamp)}
                  </span>
                  {trend.votes > 0 && (
                    <span className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>
                      ▲ {trend.votes.toLocaleString()}
                    </span>
                  )}
                  {trend.comments > 0 && (
                    <span className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>
                      💬 {trend.comments}
                    </span>
                  )}
                </div>
              </div>

              {/* Score */}
              <div className="flex flex-col items-end gap-2 flex-shrink-0">
                <div className="text-center">
                  <div className={`score-badge ${scoreClass(trend.viralScore)} text-base px-3 py-1`}>
                    {trend.viralScore}
                  </div>
                  <div className="text-xs mt-1" style={{ color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>
                    {scoreLabel(trend.viralScore)}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 flex-shrink-0">
                <a href={trend.url} target="_blank" rel="noopener noreferrer"
                  className="btn-secondary p-2" title="Open original">
                  <ExternalLink size={13} />
                </a>
                <button onClick={() => handleGenerate(trend)}
                  className="btn-neon flex items-center gap-1.5 py-2 px-3">
                  <Sparkles size={13} />
                  Generate
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

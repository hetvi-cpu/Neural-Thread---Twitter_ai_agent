import { useState, useEffect } from 'react';
import { Trash2, ThumbsUp, Minus, ThumbsDown, ChevronDown, ChevronUp, Copy, Search, Star } from 'lucide-react';
import { getHistory, updateEngagement, deleteThread } from '../api/client.js';
import toast from 'react-hot-toast';

const ENGAGEMENT_OPTIONS = [
  { value: 'high',   label: 'High',   icon: ThumbsUp,   color: '#00ff88', bg: 'rgba(0,255,136,0.1)'  },
  { value: 'medium', label: 'Medium', icon: Minus,      color: '#ffdd00', bg: 'rgba(255,221,0,0.1)'  },
  { value: 'low',    label: 'Low',    icon: ThumbsDown, color: '#ff5050', bg: 'rgba(255,80,80,0.1)'  },
];

function EngagementBadge({ engagement }) {
  const map = {
    high:    { color: '#00ff88', label: '🔥 High'   },
    medium:  { color: '#ffdd00', label: '📊 Medium' },
    low:     { color: '#ff5050', label: '📉 Low'    },
    unrated: { color: '#444466', label: '— Unrated' },
  };
  const e = map[engagement] || map.unrated;
  return (
    <span className="text-xs px-2 py-0.5 rounded font-medium"
      style={{ color: e.color, background: `${e.color}15`, border: `1px solid ${e.color}30` }}>
      {e.label}
    </span>
  );
}

function HistoryCard({ entry, onUpdate, onDelete }) {
  const [expanded, setExpanded] = useState(false);
  const [updating, setUpdating] = useState(false);

  async function handleEngagement(val) {
    setUpdating(true);
    try {
      await updateEngagement(entry.id, val);
      onUpdate(entry.id, { engagement: val });
      toast.success('Engagement updated');
    } catch { toast.error('Update failed'); }
    finally { setUpdating(false); }
  }

  async function handleDelete() {
    if (!confirm('Delete this thread?')) return;
    try {
      await deleteThread(entry.id);
      onDelete(entry.id);
      toast.success('Deleted');
    } catch { toast.error('Delete failed'); }
  }

  function copyThread() {
    const tweets = entry.thread?.tweets || [];
    const text = tweets.map(t => t.content).join('\n\n');
    navigator.clipboard.writeText(text);
    toast.success('Copied!');
  }

  const tweets = entry.thread?.tweets || [];

  return (
    <div className="card p-4 space-y-3 animate-slide-up">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold line-clamp-2 mb-1" style={{ color: 'var(--text-primary)' }}>
            {entry.topic}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <EngagementBadge engagement={entry.engagement} />
            <span className="text-xs px-2 py-0.5 rounded"
              style={{ background: 'rgba(0,180,255,0.08)', color: '#00b4ff', fontFamily: 'JetBrains Mono, monospace' }}>
              {entry.category === 'gaming' ? '🎮' : '💻'} {entry.category}
            </span>
            {entry.viralScore > 0 && (
              <span className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>
                ⚡ Score: {entry.viralScore}
              </span>
            )}
            <span className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>
              {new Date(entry.createdAt).toLocaleDateString()} · {tweets.length} tweets
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button onClick={copyThread} className="btn-secondary p-1.5" title="Copy thread">
            <Copy size={13} />
          </button>
          <button onClick={handleDelete} className="p-1.5 rounded-lg transition-all hover:bg-red-500/10"
            style={{ border: '1px solid transparent', color: '#ff5050' }} title="Delete">
            <Trash2 size={13} />
          </button>
          <button onClick={() => setExpanded(!expanded)} className="btn-secondary p-1.5">
            {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </button>
        </div>
      </div>

      {/* Engagement rating */}
      <div className="flex items-center gap-2">
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Mark as:</span>
        {ENGAGEMENT_OPTIONS.map(opt => {
          const Icon = opt.icon;
          const isActive = entry.engagement === opt.value;
          return (
            <button key={opt.value} onClick={() => handleEngagement(opt.value)} disabled={updating}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs transition-all"
              style={isActive ? {
                background: opt.bg, border: `1px solid ${opt.color}40`, color: opt.color
              } : {
                background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', color: 'var(--text-muted)'
              }}>
              <Icon size={11} />
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Expanded tweets */}
      {expanded && (
        <div className="space-y-2 pt-2 border-t animate-fade-in" style={{ borderColor: 'var(--border)' }}>
          {tweets.map((tweet, i) => (
            <div key={i} className="tweet-block">
              <div className="flex gap-2">
                <span className="text-xs font-bold w-5 flex-shrink-0 pt-0.5"
                  style={{ color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>
                  {tweet.number}
                </span>
                <p className="text-sm" style={{ color: 'var(--text-primary)' }}>{tweet.content}</p>
              </div>
            </div>
          ))}

          {/* Hashtags */}
          {entry.hashtags?.recommended && (
            <div className="p-2 rounded" style={{ background: 'rgba(0,255,136,0.05)', border: '1px solid rgba(0,255,136,0.1)' }}>
              <p className="text-xs font-mono" style={{ color: '#00ff88' }}>{entry.hashtags.recommended}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function ContentHistory() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [engFilter, setEngFilter] = useState('all');

  useEffect(() => {
    getHistory()
      .then(data => setHistory(data.history || []))
      .catch(() => toast.error('Failed to load history'))
      .finally(() => setLoading(false));
  }, []);

  function handleUpdate(id, changes) {
    setHistory(prev => prev.map(h => h.id === id ? { ...h, ...changes } : h));
  }
  function handleDelete(id) {
    setHistory(prev => prev.filter(h => h.id !== id));
  }

  const filtered = history.filter(h => {
    if (search && !h.topic.toLowerCase().includes(search.toLowerCase())) return false;
    if (engFilter !== 'all' && h.engagement !== engFilter) return false;
    return true;
  });

  const stats = {
    total: history.length,
    high: history.filter(h => h.engagement === 'high').length,
    medium: history.filter(h => h.engagement === 'medium').length,
    low: history.filter(h => h.engagement === 'low').length,
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Stats row */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total Threads', value: stats.total, color: '#00b4ff' },
          { label: 'High Engagement', value: stats.high, color: '#00ff88' },
          { label: 'Medium', value: stats.medium, color: '#ffdd00' },
          { label: 'Low', value: stats.low, color: '#ff5050' },
        ].map(s => (
          <div key={s.label} className="card p-4 text-center">
            <div className="text-2xl font-bold mb-1" style={{ color: s.color, fontFamily: 'Orbitron, monospace' }}>
              {s.value}
            </div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card p-4 flex gap-3 items-center">
        <div className="relative flex-1">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
          <input type="text" placeholder="Search threads..." value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-8 pr-4 py-2 rounded-lg text-sm outline-none"
            style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border)', color: 'var(--text-primary)', fontFamily: 'Exo 2, sans-serif' }} />
        </div>
        <div className="flex gap-2">
          {['all', 'high', 'medium', 'low', 'unrated'].map(f => (
            <button key={f} onClick={() => setEngFilter(f)}
              className="px-3 py-1.5 rounded-lg text-xs transition-all capitalize"
              style={engFilter === f ? {
                background: 'rgba(0,255,136,0.1)', border: '1px solid rgba(0,255,136,0.3)', color: '#00ff88'
              } : {
                background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', color: 'var(--text-muted)'
              }}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="spinner" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-16 text-center">
          <Star size={40} className="mx-auto mb-3 opacity-20" style={{ color: 'var(--text-muted)' }} />
          <p style={{ color: 'var(--text-muted)' }}>
            {history.length === 0 ? 'No threads saved yet. Generate and save your first thread!' : 'No threads match your filter.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(entry => (
            <HistoryCard key={entry.id} entry={entry} onUpdate={handleUpdate} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
}

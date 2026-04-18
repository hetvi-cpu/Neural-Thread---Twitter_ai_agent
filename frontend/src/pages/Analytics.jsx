import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { getAnalytics } from '../api/client.js';
import { TrendingUp, Zap, Target, BarChart3 } from 'lucide-react';
import toast from 'react-hot-toast';

const COLORS = {
  high: '#00ff88',
  medium: '#ffdd00',
  low: '#ff5050',
  unrated: '#444466',
  tech: '#00b4ff',
  gaming: '#b44fff',
  general: '#ff44aa',
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="p-2 rounded-lg text-xs" style={{ background: '#0f0f20', border: '1px solid #1a1a35' }}>
      <p style={{ color: 'var(--text-muted)' }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color || '#00ff88' }}>{p.name}: {p.value}</p>
      ))}
    </div>
  );
};

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAnalytics()
      .then(setData)
      .catch(() => toast.error('Failed to load analytics'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="spinner" />
    </div>
  );

  if (!data) return (
    <div className="text-center py-20" style={{ color: 'var(--text-muted)' }}>
      <BarChart3 size={48} className="mx-auto mb-3 opacity-20" />
      <p>No analytics data available yet.</p>
    </div>
  );

  const engagementPieData = [
    { name: 'High', value: data.byEngagement.high, key: 'high' },
    { name: 'Medium', value: data.byEngagement.medium, key: 'medium' },
    { name: 'Low', value: data.byEngagement.low, key: 'low' },
    { name: 'Unrated', value: data.byEngagement.unrated, key: 'unrated' },
  ].filter(d => d.value > 0);

  const categoryData = Object.entries(data.byCategory || {}).map(([k, v]) => ({
    name: k, count: v
  }));

  const statsCards = [
    { label: 'Total Threads', value: data.overview.totalThreads, icon: BarChart3, color: '#00b4ff' },
    { label: 'This Month', value: data.overview.recentThreads, icon: TrendingUp, color: '#00ff88' },
    { label: 'Avg Viral Score', value: data.overview.avgViralScore, icon: Zap, color: '#b44fff' },
    { label: 'Engagement Rate', value: data.overview.engagementRate, icon: Target, color: '#ffdd00' },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Stat cards */}
      <div className="grid grid-cols-4 gap-4">
        {statsCards.map(s => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="card p-5 animate-slide-up">
              <div className="flex items-start justify-between mb-3">
                <div className="p-2 rounded-lg" style={{ background: `${s.color}10` }}>
                  <Icon size={18} style={{ color: s.color }} />
                </div>
                <span className="text-2xl font-bold" style={{ color: s.color, fontFamily: 'Orbitron, monospace' }}>
                  {s.value}
                </span>
              </div>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{s.label}</p>
            </div>
          );
        })}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-3 gap-6">
        {/* Daily activity chart */}
        <div className="col-span-2 card p-5">
          <h3 className="text-xs font-bold tracking-wider mb-4" style={{ fontFamily: 'Orbitron, monospace', color: 'var(--text-muted)' }}>
            THREADS PER DAY (LAST 7 DAYS)
          </h3>
          {data.dailyData?.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={data.dailyData}>
                <XAxis dataKey="label" tick={{ fill: '#8888bb', fontSize: 11, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#8888bb', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" name="Threads" fill="#00b4ff" radius={[4, 4, 0, 0]}
                  background={{ fill: 'rgba(255,255,255,0.02)', radius: [4, 4, 0, 0] }} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-48" style={{ color: 'var(--text-muted)' }}>
              <p className="text-sm">No thread data yet</p>
            </div>
          )}
        </div>

        {/* Engagement pie */}
        <div className="card p-5">
          <h3 className="text-xs font-bold tracking-wider mb-4" style={{ fontFamily: 'Orbitron, monospace', color: 'var(--text-muted)' }}>
            ENGAGEMENT DISTRIBUTION
          </h3>
          {engagementPieData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={engagementPieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70}
                    paddingAngle={3} dataKey="value">
                    {engagementPieData.map((entry) => (
                      <Cell key={entry.key} fill={COLORS[entry.key] || '#888'} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-3">
                {engagementPieData.map(d => (
                  <div key={d.key} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[d.key] }} />
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{d.name}</span>
                    </div>
                    <span className="text-xs font-bold" style={{ color: COLORS[d.key], fontFamily: 'JetBrains Mono, monospace' }}>
                      {d.value}
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-40" style={{ color: 'var(--text-muted)' }}>
              <p className="text-xs text-center">Rate your threads to see distribution</p>
            </div>
          )}
        </div>
      </div>

      {/* Category distribution + Top topics */}
      <div className="grid grid-cols-2 gap-6">
        {/* Category chart */}
        <div className="card p-5">
          <h3 className="text-xs font-bold tracking-wider mb-4" style={{ fontFamily: 'Orbitron, monospace', color: 'var(--text-muted)' }}>
            CONTENT BY CATEGORY
          </h3>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={categoryData} layout="vertical">
                <XAxis type="number" tick={{ fill: '#8888bb', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fill: '#8888bb', fontSize: 11, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} width={60} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" name="Threads" radius={[0, 4, 4, 0]}>
                  {categoryData.map((d) => (
                    <Cell key={d.name} fill={COLORS[d.name] || '#00b4ff'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-40" style={{ color: 'var(--text-muted)' }}>
              <p className="text-xs">No data yet</p>
            </div>
          )}
        </div>

        {/* Top performing topics */}
        <div className="card p-5">
          <h3 className="text-xs font-bold tracking-wider mb-4" style={{ fontFamily: 'Orbitron, monospace', color: 'var(--text-muted)' }}>
            🏆 TOP PERFORMING TOPICS
          </h3>
          {data.topTopics?.length > 0 ? (
            <div className="space-y-3">
              {data.topTopics.map((t, i) => (
                <div key={i} className="flex items-start gap-3">
                  <span className="text-sm font-bold flex-shrink-0" style={{ color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium line-clamp-1" style={{ color: 'var(--text-primary)' }}>{t.topic}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{t.category}</span>
                      <span className="text-xs" style={{ color: '#00ff88', fontFamily: 'JetBrains Mono, monospace' }}>
                        ⚡ {t.viralScore}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-40" style={{ color: 'var(--text-muted)' }}>
              <p className="text-xs text-center">Mark threads as "High" engagement to see top performers</p>
            </div>
          )}
        </div>
      </div>

      {/* AI Learning note */}
      <div className="card p-4 flex items-center gap-4">
        <div className="p-3 rounded-lg flex-shrink-0" style={{ background: 'rgba(0,255,136,0.08)', border: '1px solid rgba(0,255,136,0.2)' }}>
          <Zap size={20} style={{ color: '#00ff88' }} />
        </div>
        <div>
          <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>AI Learning System Active</p>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
            The AI analyzes your {data.byEngagement.high} high-engagement threads to generate better ideas.
            Rate more threads to improve AI recommendations over time.
          </p>
        </div>
      </div>
    </div>
  );
}

import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, TrendingUp, Sparkles, Image,
  History, BarChart3, Zap, ChevronRight
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

const navItems = [
  { path: '/',           label: 'Dashboard',      icon: LayoutDashboard, accent: 'green' },
  { path: '/trends',     label: 'Trending',        icon: TrendingUp,      accent: 'blue'  },
  { path: '/generator',  label: 'Thread Gen',      icon: Sparkles,        accent: 'purple'},
  { path: '/images',     label: 'Image Gen',       icon: Image,           accent: 'pink'  },
  { path: '/history',    label: 'History',         icon: History,         accent: 'yellow'},
  { path: '/analytics',  label: 'Analytics',       icon: BarChart3,       accent: 'green' },
  { path: '/workflow',   label: 'Workflow Builder', icon: Zap,             accent: 'blue'  },
];

const accentColors = {
  green:  { text: '#00ff88', bg: 'rgba(0,255,136,0.1)',  border: 'rgba(0,255,136,0.3)'  },
  blue:   { text: '#00b4ff', bg: 'rgba(0,180,255,0.1)',  border: 'rgba(0,180,255,0.3)'  },
  purple: { text: '#b44fff', bg: 'rgba(180,79,255,0.1)', border: 'rgba(180,79,255,0.3)' },
  pink:   { text: '#ff44aa', bg: 'rgba(255,68,170,0.1)', border: 'rgba(255,68,170,0.3)' },
  yellow: { text: '#ffdd00', bg: 'rgba(255,221,0,0.1)',  border: 'rgba(255,221,0,0.3)'  },
};

export default function Sidebar() {
  const { health, trends } = useApp();
  const location = useLocation();

  return (
    <aside
      className="w-64 flex-shrink-0 flex flex-col border-r"
      style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}
    >
      {/* Logo */}
      <div className="p-6 border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-3">
          <div className="relative">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{ background: 'rgba(0,255,136,0.1)', border: '1px solid rgba(0,255,136,0.3)' }}
            >
              <Zap size={20} style={{ color: '#00ff88' }} />
            </div>
            <div
              className="absolute -top-1 -right-1 w-3 h-3 rounded-full animate-pulse-green"
              style={{ background: '#00ff88' }}
            />
          </div>
          <div>
            <div
              className="text-sm font-bold tracking-widest"
              style={{ fontFamily: 'Orbitron, monospace', color: '#00ff88' }}
            >
              NEURAL
            </div>
            <div className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>
              THREAD v1.0
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ path, label, icon: Icon, accent }) => {
          const isActive = location.pathname === path;
          const colors = accentColors[accent];
          return (
            <NavLink key={path} to={path}>
              <div
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group cursor-pointer"
                style={isActive ? {
                  background: colors.bg,
                  border: `1px solid ${colors.border}`,
                } : {
                  border: '1px solid transparent',
                }}
              >
                <Icon
                  size={17}
                  style={{ color: isActive ? colors.text : 'var(--text-muted)', transition: 'color 0.2s' }}
                />
                <span
                  className="text-sm font-medium flex-1"
                  style={{
                    color: isActive ? colors.text : 'var(--text-muted)',
                    fontFamily: 'Exo 2, sans-serif',
                    transition: 'color 0.2s',
                  }}
                >
                  {label}
                </span>
                {isActive && (
                  <ChevronRight size={14} style={{ color: colors.text }} />
                )}
              </div>
            </NavLink>
          );
        })}
      </nav>

      {/* Status Panel */}
      <div className="p-4 border-t space-y-3" style={{ borderColor: 'var(--border)' }}>
        <div className="text-xs font-semibold tracking-widest mb-2"
          style={{ color: 'var(--text-muted)', fontFamily: 'Orbitron, monospace' }}>
          SYSTEM STATUS
        </div>
        <StatusRow label="Backend" ok={health?.status === 'online'} />
        <StatusRow label="Gemini AI" ok={health?.services?.gemini} />
        <StatusRow label="Groq AI" ok={health?.services?.groq} />
        <div className="pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
          <div className="flex justify-between items-center">
            <span className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>
              Trends loaded
            </span>
            <span className="text-xs font-bold" style={{ color: '#00ff88', fontFamily: 'JetBrains Mono, monospace' }}>
              {trends.length}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}

function StatusRow({ label, ok }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</span>
      <div className="flex items-center gap-1.5">
        <span className="status-dot" style={{
          background: ok === undefined ? '#444466' : ok ? '#00ff88' : '#ff4444',
          boxShadow: ok ? '0 0 6px #00ff88' : ok === false ? '0 0 6px #ff4444' : 'none',
        }} />
        <span className="text-xs" style={{
          color: ok === undefined ? '#444466' : ok ? '#00ff88' : '#ff4444',
          fontFamily: 'JetBrains Mono, monospace',
        }}>
          {ok === undefined ? 'UNKNOWN' : ok ? 'ONLINE' : 'OFFLINE'}
        </span>
      </div>
    </div>
  );
}

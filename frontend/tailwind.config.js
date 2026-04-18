/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#07070f',
          secondary: '#0d0d1a',
          card: '#0f0f20',
          hover: '#141428',
          border: '#1a1a35',
        },
        neon: {
          green: '#00ff88',
          blue: '#00b4ff',
          purple: '#b44fff',
          pink: '#ff44aa',
          yellow: '#ffdd00',
        },
        text: {
          primary: '#e8e8ff',
          secondary: '#8888bb',
          muted: '#444466',
        },
      },
      fontFamily: {
        display: ['"Orbitron"', 'monospace'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
        sans: ['"Exo 2"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        neon: '0 0 20px rgba(0, 255, 136, 0.3)',
        'neon-blue': '0 0 20px rgba(0, 180, 255, 0.3)',
        'neon-purple': '0 0 20px rgba(180, 79, 255, 0.3)',
        card: '0 4px 24px rgba(0, 0, 0, 0.4)',
        glow: '0 0 40px rgba(0, 255, 136, 0.15)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'slide-in': 'slideIn 0.3s ease-out',
        scan: 'scan 8s linear infinite',
      },
      keyframes: {
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: 'translateY(16px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        slideIn: { from: { opacity: 0, transform: 'translateX(-16px)' }, to: { opacity: 1, transform: 'translateX(0)' } },
        scan: { '0%': { transform: 'translateY(-100%)' }, '100%': { transform: 'translateY(100vh)' } },
      },
    },
  },
  plugins: [],
};

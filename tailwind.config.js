/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        cream: '#f5efe6',
        dim: '#8a8278',
        ink: '#0c0b0a',
        panel: '#16140f',
        rule: '#1f1c17',
        edge: '#3a352e',
        well: '#2a2620',
        muted: '#bdb5a7',
        soft: '#d6cebf',
        stroop: {
          red: '#ef4444',
          green: '#22c55e',
          blue: '#3b82f6',
          yellow: '#facc15',
          purple: '#a855f7',
          orange: '#fb923c',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        body: ['var(--font-body)', '-apple-system', 'BlinkMacSystemFont', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
        prompt: [
          'var(--font-body)',
          '-apple-system',
          'BlinkMacSystemFont',
          'system-ui',
          'Segoe UI',
          'Hiragino Sans',
          'Yu Gothic',
          'Noto Sans CJK SC',
          'Noto Sans CJK JP',
          'Noto Sans KR',
          'Noto Sans Devanagari',
          'Noto Sans Arabic',
          'sans-serif',
        ],
      },
      keyframes: {
        stroopFade: {
          from: { opacity: '0', transform: 'translateY(4px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        stroopPop: {
          from: { opacity: '0', transform: 'scale(0.6)' },
          to:   { opacity: '1', transform: 'scale(1)' },
        },
      },
      animation: {
        'stroop-fade': 'stroopFade 180ms ease-out',
        'stroop-pop':  'stroopPop 240ms cubic-bezier(0.34, 1.56, 0.64, 1) backwards',
      },
    },
  },
  plugins: [],
};

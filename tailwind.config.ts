import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        terminal: {
          bg: '#0D1117',
          surface: '#161B22',
          'surface-elevated': '#21262D',
          border: '#30363D',
        },
        matrix: {
          DEFAULT: '#00FF41',
          dim: 'rgba(0, 255, 65, 0.5)',
          dark: 'rgba(0, 255, 65, 0.2)',
        },
        cyber: {
          cyan: '#00D9FF',
          'cyan-dim': 'rgba(0, 217, 255, 0.5)',
          amber: '#FF9F0A',
          'amber-dim': 'rgba(255, 159, 10, 0.5)',
          red: '#FF453A',
        },
        text: {
          primary: '#E6EDF3',
          secondary: '#7D8590',
          muted: '#484F58',
        },
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'monospace'],
        sans: ['Inter', 'Space Grotesk', 'system-ui', 'sans-serif'],
      },
      animation: {
        'blink': 'blink 1s step-end infinite',
        'glow-pulse': 'glow-pulse 2s ease-in-out infinite',
        'scan': 'scan 8s linear infinite',
      },
      keyframes: {
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
        'glow-pulse': {
          '0%, 100%': { 
            boxShadow: '0 0 20px rgba(0, 255, 65, 0.3)',
            textShadow: '0 0 10px rgba(0, 255, 65, 0.5)',
          },
          '50%': { 
            boxShadow: '0 0 30px rgba(0, 255, 65, 0.5)',
            textShadow: '0 0 20px rgba(0, 255, 65, 0.8)',
          },
        },
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
      },
      boxShadow: {
        'glow-green': '0 0 20px rgba(0, 255, 65, 0.3)',
        'glow-cyan': '0 0 20px rgba(0, 217, 255, 0.3)',
        'glow-amber': '0 0 20px rgba(255, 159, 10, 0.3)',
        'terminal': '0 4px 20px rgba(0, 0, 0, 0.5)',
      },
      textShadow: {
        'glow': '0 0 10px rgba(0, 255, 65, 0.5)',
        'glow-cyan': '0 0 10px rgba(0, 217, 255, 0.5)',
      },
    },
  },
  plugins: [
    function({ addUtilities }: { addUtilities: Function }) {
      addUtilities({
        '.text-glow': {
          textShadow: '0 0 10px rgba(0, 255, 65, 0.5)',
        },
        '.text-glow-cyan': {
          textShadow: '0 0 10px rgba(0, 217, 255, 0.5)',
        },
        '.text-glow-amber': {
          textShadow: '0 0 10px rgba(255, 159, 10, 0.5)',
        },
      });
    },
  ],
};

export default config;

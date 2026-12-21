/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        body: ['DM Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        bg: '#080c14',
        surface: '#0d1421',
        'surface-alt': '#111927',
        accent: '#00d4ff',
        gold: '#f5c518',
        coral: '#ff6b6b',
        emerald: '#00e5a0',
        purple: '#b388ff',
      },
      backdropBlur: {
        glass: '24px',
      },
      animation: {
        'fade-up': 'fadeUp 0.4s ease both',
        'glow': 'glow 3s ease-in-out infinite',
        'float': 'float 4s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        glow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(0,212,255,0.35)' },
          '50%': { boxShadow: '0 0 40px rgba(0,212,255,0.35), 0 0 60px rgba(0,212,255,0.12)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
};

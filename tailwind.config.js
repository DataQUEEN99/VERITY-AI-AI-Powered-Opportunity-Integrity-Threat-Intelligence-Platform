/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        midnight: {
          950: '#050811',
          900: '#090F1D',
          850: '#0D1526',
          800: '#111B30',
          700: '#18243E',
        },
        accent: {
          blue: '#3B82F6',
          cyan: '#06B6D4',
          violet: '#8B5CF6',
          emerald: '#10B981',
          amber: '#F59E0B',
          rose: '#F43F5E',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        panel: '0 8px 30px rgba(2, 6, 23, 0.45)',
        glow: '0 0 0 1px rgba(59, 130, 246, 0.25), 0 10px 30px rgba(15, 23, 42, 0.6)',
      },
    },
  },
  plugins: [],
};

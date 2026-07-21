/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        blueprint: {
          bg: '#0a0a0a',
          panel: '#111111',
          border: '#222222',
          text: '#e5e5e5',
          muted: '#888888',
        },
        aws: '#FF9900',
        azure: '#0078D4',
        gcp: '#4285F4',
      },
    },
  },
  plugins: [],
};

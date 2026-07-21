/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['DM Sans', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50:  '#fef9ee',
          100: '#fdf0d1',
          200: '#fade9f',
          300: '#f7c76c',
          400: '#f3af44',
          500: '#e88a20',   // primary gold
          600: '#d97706',
          700: '#b45c0a',
          800: '#8f4710',
          900: '#733b11',
          950: '#421c06',
        },
        surface: {
          DEFAULT: '#0E0F14',
          1: '#15171F',
          2: '#1D202B',
          3: '#262A38',
          4: '#2F3445',
        },
        border: {
          DEFAULT: '#262A38',
          strong: '#32374A',
        },
        text: {
          primary: '#ECEDF2',
          secondary: '#979BB0',
          muted: '#5F6480',
        },
        accent: {
          gold: '#E8A838',
          teal: '#34D399',
          blue: '#6366F1',
        },
      },
    },
  },
  plugins: [],
}
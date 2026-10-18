/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#050B14',
          900: '#0A192F',
          850: '#0B1F3B',
          800: '#0F284A',
          700: '#183B6B',
          border: '#1E2D4A',
        },
        pastel: {
          lavender: '#C29DF9',
          lilac: '#E0D6FF',
          violet: '#B19CD9',
          glow: '#9B72CF',
          deep: '#7C5CFC',
          midnight: '#0E0C15',
          surface: '#171324',
          border: '#2E2447',
        },
        slate: {
          50: '#F8FAFC',
          100: '#F1F5F9',
          200: '#E2E8F0',
          300: '#CBD5E1',
          400: '#94A3B8',
          500: '#64748B',
          600: '#475569',
          700: '#334155',
          800: '#221C38',
          900: '#171324',
          950: '#0E0C15',
        },
        indigo: {
          50: '#EEF2FF',
          100: '#E0E7FF',
          200: '#C7D2FE',
          300: '#DDD6FE',
          400: '#C29DF9',
          500: '#818CF8',
          600: '#4F46E5',
          700: '#4338CA',
          800: '#3730A3',
          900: '#1E1B4B',
          950: '#0E0C15',
        },
        purple: {
          50: '#FAF5FF',
          100: '#F3E8FF',
          200: '#E9D5FF',
          300: '#DDD6FE',
          400: '#C29DF9',
          500: '#A855F7',
          600: '#7C3AED',
          700: '#6D28D9',
          800: '#5B21B6',
          900: '#2E1065',
          950: '#130924',
        },
        brand: {
          50: '#EEF2FF',
          100: '#E0E7FF',
          400: '#C29DF9',
          500: '#818CF8',
          600: '#4F46E5',
          900: '#171324',
        },
        emerald: {
          400: '#34d399',
          500: '#10b981',
          600: '#059669',
        },
        amber: {
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      }
    },
  },
  plugins: [],
}

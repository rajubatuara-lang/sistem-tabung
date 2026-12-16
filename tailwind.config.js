/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        sage: {
          50: '#F4F6F2',
          100: '#E7EBE3',
          200: '#CFD8C9',
          300: '#AEBFA4',
          400: '#8FA883',
          500: '#7C9A83',
          600: '#6B8A72',
          700: '#5B7462',
          800: '#4A5E4F',
          900: '#3A4A3E',
        },
        cream: {
          DEFAULT: '#FAF8F4',
          dark: '#F3F0E9',
        },
        terracotta: {
          50: '#FBF1ED',
          100: '#F6E0D7',
          500: '#D8846B',
          600: '#C96D53',
          700: '#B25A43',
        },
        honey: {
          50: '#FBF6E8',
          100: '#F5EBCC',
          700: '#A8862E',
        },
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

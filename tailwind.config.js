/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        hand: ['Caveat', 'cursive'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        linen: '#E9E1D3',
        paper: '#FBF7EF',
        ink: '#3B2A20',
        muted: '#8B7B6B',
        leather: { 400: '#7A4E36', 600: '#5B3A29', 800: '#3E2418' },
        gold: { 300: '#F1D58A', 500: '#D4A548', 700: '#A87A22' },
        forest: { 500: '#3A6B52', 700: '#2A4F3C' },
        brick: '#B5452F',
      },
    },
  },
  plugins: [],
}

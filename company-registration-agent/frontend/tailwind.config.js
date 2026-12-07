/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50:  '#eff4ff',
          100: '#dbe8fe',
          200: '#bfd4fe',
          300: '#93b4fd',
          400: '#6089fa',
          500: '#3b5cf6',
          600: '#1e3a8a',
          700: '#1e3179',
          800: '#1e2f6b',
          900: '#172354',
          950: '#0f1733',
        },
        primary: '#1e3a8a',
        'primary-dark': '#172354',
        'primary-light': '#3b5cf6',
        accent: '#60a5fa',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 12px 0 rgba(30,58,138,0.08)',
        'card-hover': '0 8px 24px 0 rgba(30,58,138,0.15)',
      },
    },
  },
  plugins: [],
}



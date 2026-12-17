/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: {
          950: '#060a14',
          900: '#0b1222',
          800: '#111b33',
          700: '#1a2744',
        },
      },
      boxShadow: {
        card: '0 4px 24px -4px rgba(11, 18, 34, 0.08), 0 2px 8px -2px rgba(11, 18, 34, 0.04)',
        glow: '0 10px 40px -10px rgba(124, 58, 237, 0.45)',
      },
    },
  },
  plugins: [],
};

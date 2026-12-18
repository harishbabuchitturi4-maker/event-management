/** @type {import('tailwindcss').Config} */
// Theme color tokens for EVENTIFY (Ocean Slate + Emerald Teal + Warm Amber).
// Edit `brand` or `ocean` scales here (and CSS variables in `src/index.css`) to re-theme the app.
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Dark surface palette (navbar, hero, footer, dark banners)
        ocean: {
          950: '#0b1320',
          900: '#0f172a',
          800: '#1e293b',
          700: '#334155',
        },
        // Primary brand accent (Emerald Teal — buttons, links, active states)
        brand: {
          50: '#f0fdfa',
          100: '#ccfbf1',
          200: '#99f6e4',
          300: '#5eead4',
          400: '#2dd4bf',
          500: '#14b8a6',
          600: '#0d9488',
          700: '#0f766e',
          800: '#115e59',
          900: '#134e4a',
        },
      },
      boxShadow: {
        card: '0 4px 20px -4px rgba(15, 23, 42, 0.06), 0 2px 6px -2px rgba(15, 23, 42, 0.03)',
        glow: '0 8px 22px -6px rgba(13, 148, 136, 0.32)',
      },
    },
  },
  plugins: [],
};

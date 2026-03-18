/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: {
          50: '#f7f7f8',
          100: '#e7e7ea',
          200: '#cfcfd6',
          300: '#a9a9b7',
          400: '#7c7c90',
          500: '#55556d',
          600: '#3d3d53',
          700: '#2c2c3d',
          800: '#1b1b27',
          900: '#101019',
          950: '#0a0a10',
        },
        sage: {
          400: '#72f0c2',
          500: '#3ad9a7',
        },
      },
      keyframes: {
        fadeInUp: {
          '0%': { opacity: 0, transform: 'translateY(6px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        typing: {
          '0%, 100%': { transform: 'translateY(0)', opacity: 0.6 },
          '50%': { transform: 'translateY(-2px)', opacity: 1 },
        },
      },
      animation: {
        fadeInUp: 'fadeInUp 220ms ease-out both',
        typing: 'typing 900ms ease-in-out infinite',
      },
    },
  },
  plugins: [],
};


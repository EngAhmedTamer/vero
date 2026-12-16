/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#0A0C10', 900: '#07080B', 800: '#11141B', 700: '#181C25', 600: '#232835', 500: '#323949' },
        mist: { DEFAULT: '#E9ECF2', 300: '#B7BFCD', 400: '#8B94A6', 500: '#636C7E' },
        ember: { DEFAULT: '#FF6B4A', 600: '#F2512E', 300: '#FF9C84' },
        mint: '#3DDC97',
        gold: '#F6C453',
      },
      fontFamily: { sans: ['"Readex Pro"', 'system-ui', 'sans-serif'] },
      maxWidth: { site: '1480px' },
    },
  },
  plugins: [],
};

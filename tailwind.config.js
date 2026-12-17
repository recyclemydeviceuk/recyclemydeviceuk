/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // The whole site and both panels use white plus the logo green.
        // DEFAULT is the exact logo colour (fills, buttons, borders). Use 700+ for green text on white.
        brand: {
          DEFAULT: '#00bf63',
          50: '#effbf5',
          100: '#ddf7e9',
          200: '#b9eed2',
          300: '#84e0b0',
          400: '#3fcf88',
          600: '#00a756',
          700: '#007f41',
          800: '#006634',
          900: '#004d27',
        },
        // Neutrals for text, lines and soft grey cards.
        ink: {
          50: '#fafafa',
          100: '#f6f7f9',
          200: '#e5e7ea',
          300: '#ced2d6',
          400: '#9ea5ad',
          500: '#676e76',
          600: '#596066',
          700: '#454c52',
          800: '#383f45',
          900: '#24292e',
          1000: '#1a1d1f',
        },
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      maxWidth: {
        site: '1240px',
      },
      transitionTimingFunction: {
        spring: 'cubic-bezier(0.3, 1.4, 0.5, 1)',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(26, 29, 31, 0.04), 0 8px 24px rgba(26, 29, 31, 0.06)',
        lift: '0 12px 32px rgba(26, 29, 31, 0.10)',
      },
    },
  },
  plugins: [
    // "festive:block" only applies while the Christmas look is on, see index.html
    ({ addVariant }) => addVariant('festive', '.festive &'),
  ],
};

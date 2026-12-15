/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    // Flat design: shadows, gradients, blurs and decorative animations are switched off here,
    // so those utilities produce nothing even if one is used by mistake.
    boxShadow: { none: 'none' },
    dropShadow: { none: '0 0 #0000' },
    backgroundImage: { none: 'none' },
    blur: { none: '0' },
    backdropBlur: { none: '0' },
    // Only the loading spinner moves.
    animation: { none: 'none', spin: 'spin 1s linear infinite' },
    extend: {
      colors: {
        // Accent: lime #c5ed88. Solid fills take dark text (night-950).
        brand: {
          DEFAULT: '#c5ed88',
          50: '#f7fdee',
          100: '#eefbdb',
          200: '#d6f3a8',
          300: '#c5ed88',
          400: '#b0e163',
          500: '#96cc45',
          600: '#76a933',
          700: '#5a822a',
          800: '#466624',
          900: '#3a5421',
          950: '#1d2e0d',
        },
        // Neutral greys. 950 is the page, 900 the cards, 800 the borders.
        night: {
          50: '#fafafa',
          100: '#ededed',
          200: '#d4d4d4',
          300: '#a8a8a8',
          400: '#8f8f8f',
          500: '#7a7a7a',
          600: '#525252',
          700: '#383838',
          800: '#262626',
          850: '#1c1c1c',
          900: '#141414',
          950: '#0a0a0a',
        },
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
      maxWidth: {
        site: '1200px',
      },
    },
  },
  plugins: [],
};

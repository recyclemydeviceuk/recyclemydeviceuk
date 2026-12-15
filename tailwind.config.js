/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Brand accent: lime #c5ed88. Use with dark text (night-950) on solid fills.
        brand: {
          DEFAULT: '#c5ed88',
          50: '#f7fdee',
          100: '#eefbdb',
          200: '#ddf6b8',
          300: '#c5ed88',
          400: '#b0e163',
          500: '#96cc45',
          600: '#76a933',
          700: '#5a822a',
          800: '#466624',
          900: '#3a5421',
          950: '#1d2e0d',
        },
        // Dark neutrals with a faint olive tint. 950 is the page, 900 the cards, 50 the main text.
        night: {
          50: '#f5f6f3',
          100: '#e7e9e4',
          200: '#ccd0c7',
          300: '#a6aba0',
          400: '#80867a',
          500: '#5f6559',
          600: '#43483f',
          700: '#2e322b',
          800: '#1f221d',
          850: '#181a16',
          900: '#111310',
          950: '#080907',
        },
        // Kept so any leftover `primary` usage picks up the new accent.
        primary: {
          DEFAULT: '#c5ed88',
          dark: '#b0e163',
          light: '#ddf6b8',
        },
        secondary: {
          DEFAULT: '#1f221d',
          light: '#2e322b',
        },
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        display: ['"Bricolage Grotesque"', 'Inter', 'sans-serif'],
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      maxWidth: {
        site: '1240px',
      },
      boxShadow: {
        soft: '0 1px 0 rgba(255,255,255,0.04) inset, 0 12px 32px rgba(0,0,0,0.35)',
        lift: '0 20px 48px rgba(0,0,0,0.55)',
        glow: '0 0 0 1px rgba(197,237,136,0.35), 0 12px 40px rgba(197,237,136,0.18)',
        'glow-lg': '0 0 80px rgba(197,237,136,0.25)',
      },
      keyframes: {
        marquee: {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(-50%)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.9)', opacity: '0.7' },
          '100%': { transform: 'scale(1.6)', opacity: '0' },
        },
      },
      animation: {
        marquee: 'marquee 40s linear infinite',
        float: 'float 6s ease-in-out infinite',
        'fade-up': 'fade-up 0.7s cubic-bezier(0.22, 1, 0.36, 1) both',
        'pulse-ring': 'pulse-ring 1.8s ease-out infinite',
      },
    },
  },
  plugins: [],
};

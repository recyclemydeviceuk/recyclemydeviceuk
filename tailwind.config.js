/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Admin + seller panels keep the original green.
        primary: {
          DEFAULT: '#1b981b',
          dark: '#157a15',
          light: '#20b020',
        },
        secondary: {
          DEFAULT: '#2D2D2D',
          light: '#3D3D3D',
        },
        // Public site theme: warm amber accent on black / cool greys.
        accent: {
          100: '#fffcf3',
          200: '#fffaec',
          300: '#fff5d8',
          400: '#ffe9a6',
          500: '#ffde7a',
          600: '#ffcf3f',
          700: '#ffc107',
          800: '#efb300',
          900: '#dba400',
        },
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
        success: {
          100: '#eefcf4',
          200: '#d9f9e6',
          500: '#3bb273',
          700: '#2f9461',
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
      boxShadow: {
        soft: '0 1px 2px rgba(26, 29, 31, 0.04), 0 8px 24px rgba(26, 29, 31, 0.06)',
        lift: '0 12px 32px rgba(26, 29, 31, 0.10)',
      },
    },
  },
  plugins: [],
};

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
          DEFAULT: '#0F1C2E',
          light: '#1B2D45',
          dark: '#09121E',
        },
        gold: {
          DEFAULT: '#C9A227',
          light: '#DFBE54',
          dark: '#A6831A',
          muted: '#F5EED8',
        },
        beige: {
          DEFAULT: '#FAF7F2',
          warm: '#F3EDE2',
          card: '#FFFFFF',
          border: '#E8E0D2',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 30px rgba(15, 28, 46, 0.06)',
        card: '0 12px 36px rgba(15, 28, 46, 0.08)',
      },
    },
  },
  plugins: [],
}

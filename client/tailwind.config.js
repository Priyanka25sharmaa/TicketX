/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        page: '#0D0D12', 
        card: '#13131C', 
        elevated: '#1E1E2E',
        purple: { DEFAULT: '#8B5CF6', light: '#A855F7', dark: '#7C3AED' },
        pink: '#EC4899'
      },
      fontFamily: {
        display: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif']
      },
      borderRadius: { '4xl': '2rem', '5xl': '2.5rem' }
    }
  },
  plugins: [],
}

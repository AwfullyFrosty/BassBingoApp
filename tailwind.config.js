/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bingo: {
          b: '#3b82f6', // Blue
          i: '#ef4444', // Red
          n: '#10b981', // Green
          g: '#f59e0b', // Amber/Orange
          o: '#8b5cf6', // Purple
        }
      }
    },
  },
  plugins: [],
}

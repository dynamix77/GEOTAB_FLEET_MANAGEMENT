/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'fox-blue': '#1e3a5f',
        'fox-orange': '#f97316',
      }
    },
  },
  plugins: [],
}

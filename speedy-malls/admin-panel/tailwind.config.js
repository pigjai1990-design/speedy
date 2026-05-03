/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: { 600: '#2563eb', 500: '#3b82f6' }
      }
    }
  },
  plugins: [],
}
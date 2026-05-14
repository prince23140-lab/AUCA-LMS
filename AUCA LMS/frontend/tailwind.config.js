/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#005696', // AUCA Blue
          light: '#3378ab',
          dark: '#003d6a',
        },
        secondary: {
          DEFAULT: '#f39c12', // Complementary Gold/Orange if needed
          light: '#f7b731',
          dark: '#d35400',
        }
      }
    },
  },
  plugins: [],
}

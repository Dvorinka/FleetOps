/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#f05023",
        primarySoft: "#f050231f",
        borderSoft: "#f0502333",
        elementBg: "#f2f2f2",
        textPrimary: "#2e2e2e",
        buttonPrimary: "#f05023",
        buttonHover: "#e04520"
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"]
      }
    },
  },
  plugins: [],
}

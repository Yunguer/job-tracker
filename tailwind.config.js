/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: ["./pages/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        fundo: "rgb(var(--fundo) / <alpha-value>)",
        superficie: "rgb(var(--superficie) / <alpha-value>)",
        "superficie-2": "rgb(var(--superficie-2) / <alpha-value>)",
        borda: "rgb(var(--borda) / <alpha-value>)",
        principal: "rgb(var(--principal) / <alpha-value>)",
        suave: "rgb(var(--suave) / <alpha-value>)",
        acento: "rgb(var(--acento) / <alpha-value>)",
        perigo: "rgb(var(--perigo) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

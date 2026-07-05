/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/popup/**/*.{js,jsx,html}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#fffbea",
          100: "#fff3c4",
          400: "#ffd54f",
          500: "#ffc107",
          600: "#ffa000",
        },
      },
    },
  },
  plugins: [],
};

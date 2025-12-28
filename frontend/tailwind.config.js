const defaultTheme = require('tailwindcss/defaultTheme');

module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        inter: ['Inter', ...defaultTheme.fontFamily.sans],
        poppins: ['Poppins', 'sans-serif'],
      },
      colors: {
        primary: "#16a34a",
        primaryLight: "#dcfce7",
        accent: "#34d399",
      },
      boxShadow: {
        soft: "0 8px 30px rgba(0,0,0,0.05)",
        glow: "0 0 20px rgba(52,211,153,0.2)",
      },
    },
  },
  plugins: [],
};

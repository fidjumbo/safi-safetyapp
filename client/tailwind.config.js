
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          950: "#101D3A",
          900: "#172B50",
          800: "#203D70",
          700: "#2856A6",
          600: "#3478E8",
          500: "#1769FF",
          100: "#E8F0FF",
          50: "#F3F7FF",
        },
        safety: {
          700: "#1248C5",
          600: "#1769FF",
          500: "#3485FF",
          100: "#E5EFFF",
          50: "#F2F7FF",
        },
        permit: {
          800: "#006D64",
          700: "#008B7D",
          600: "#00A995",
          500: "#12C6AD",
          100: "#D9F8F2",
          50: "#F0FFFC",
        },
        surface: "#F3F6FC",
        accent: {
          600: "#F59E0B",
          500: "#FFB020",
          100: "#FFF1CC",
        },
      },
      boxShadow: {
        panel: "0 12px 36px rgba(16, 29, 58, 0.08)",
        elevated: "0 20px 55px rgba(16, 29, 58, 0.14)",
        glow: "0 12px 35px rgba(23, 105, 255, 0.22)",
        teal: "0 12px 35px rgba(0, 169, 149, 0.20)",
      },
      borderRadius: {
        "2xl": "1.25rem",
        "3xl": "1.75rem",
      },
      transitionDuration: {
        400: "400ms",
      },
    },
  },
  plugins: [],
};

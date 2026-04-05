/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        gold: {
          50:  "#FFFBEB",
          100: "#FEF3C7",
          200: "#FDE68A",
          300: "#FCD34D",
          400: "#FBBF24",
          500: "#F5B700",
          600: "#D97706",
          700: "#B45309",
          800: "#92400E",
          900: "#78350F",
        },
        dark: {
          900: "#050505",
          800: "#0A0A0A",
          700: "#111111",
          600: "#1A1A1A",
          500: "#222222",
          400: "#2A2A2A",
          300: "#333333",
        },
      },
      fontFamily: {
        display: ["Bebas Neue", "Montserrat", "sans-serif"],
        body: ["DM Sans", "Inter", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      boxShadow: {
        gold: "0 0 20px rgba(245,183,0,0.4)",
        "gold-lg": "0 0 40px rgba(245,183,0,0.5)",
        "gold-sm": "0 0 10px rgba(245,183,0,0.25)",
      },
      keyframes: {
        "scan-line": {
          "0%": { transform: "translateY(-100%)", opacity: "0.5" },
          "100%": { transform: "translateY(100vh)", opacity: "0" },
        },
        pulse_gold: {
          "0%, 100%": { boxShadow: "0 0 10px rgba(245,183,0,0.3)" },
          "50%": { boxShadow: "0 0 30px rgba(245,183,0,0.7)" },
        },
        "data-stream": {
          "0%": { opacity: "0", transform: "translateX(-10px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
      },
      animation: {
        "scan-line": "scan-line 3s linear infinite",
        pulse_gold: "pulse_gold 2s ease-in-out infinite",
        "data-stream": "data-stream 0.3s ease-out forwards",
      },
    },
  },
  plugins: [],
};

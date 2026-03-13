// forge/client/tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        mono: ["'JetBrains Mono'", "monospace"],
        display: ["'Bebas Neue'", "sans-serif"],
        body: ["'DM Sans'", "sans-serif"],
      },
      colors: {
        forge: {
          bg:      "#080808",
          surface: "#111111",
          border:  "#1e1e1e",
          amber:   "#f59e0b",
          amber2:  "#fbbf24",
          green:   "#22c55e",
          red:     "#ef4444",
          muted:   "#555555",
          text:    "#e5e5e5",
        },
      },
      animation: {
        "pulse-amber": "pulseAmber 2s ease-in-out infinite",
        "scan":        "scan 3s linear infinite",
        "fade-in":     "fadeIn 0.4s ease forwards",
        "slide-up":    "slideUp 0.3s ease forwards",
      },
      keyframes: {
        pulseAmber: {
          "0%, 100%": { opacity: "1" },
          "50%":      { opacity: "0.4" },
        },
        scan: {
          "0%":   { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100vh)" },
        },
        fadeIn: {
          from: { opacity: "0" },
          to:   { opacity: "1" },
        },
        slideUp: {
          from: { opacity: "0", transform: "translateY(8px)" },
          to:   { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};
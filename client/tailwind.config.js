/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        aurora: {
          bg: "#050510",
          surface: "#0c0c24",
          card: "#101030",
          border: "#2a2a5a",
          purple: "#7c3aed",
          "purple-light": "#a855f7",
          teal: "#0d9488",
          "teal-light": "#2dd4bf",
          text: "#e2e8f0",
          muted: "#94a3b8",
          accent: "#f0abfc",
          pink: "#f472b6",
          blue: "#818cf8",
        },
      },
      fontFamily: {
        display: ["'Syne'", "sans-serif"],
        body: ["'DM Sans'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      backgroundImage: {
        "aurora-gradient":
          "linear-gradient(135deg, #7c3aed 0%, #6366f1 50%, #0d9488 100%)",
        "aurora-subtle":
          "linear-gradient(135deg, rgba(124,58,237,0.2) 0%, rgba(13,148,136,0.18) 100%)",
        "card-gradient":
          "linear-gradient(145deg, rgba(22,22,58,0.9), rgba(12,12,36,0.95))",
        "shimmer-bar":
          "linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent)",
      },
      boxShadow: {
        aurora:
          "0 0 40px rgba(124,58,237,0.25), 0 0 80px rgba(13,148,136,0.12)",
        "aurora-sm": "0 0 20px rgba(124,58,237,0.2)",
        glass: "0 8px 32px rgba(0,0,0,0.45)",
        glow: "0 0 60px rgba(124, 58, 237, 0.15)",
      },
      animation: {
        "fade-in": "fadeIn 0.55s ease-out",
        "slide-up": "slideUp 0.5s cubic-bezier(0.22, 1, 0.36, 1)",
        "pulse-slow": "pulse 3.5s ease-in-out infinite",
        shimmer: "shimmer 2s linear infinite",
        float: "floatY 6s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: 0 },
          "100%": { opacity: 1 },
        },
        slideUp: {
          "0%": { opacity: 0, transform: "translateY(20px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        floatY: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
    },
  },
  plugins: [],
}

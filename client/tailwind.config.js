/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        aurora: {
          bg: "#0d0d1a",
          surface: "#12122a",
          card: "#16163a",
          border: "#2a2a5a",
          purple: "#7c3aed",
          "purple-light": "#a855f7",
          teal: "#0d9488",
          "teal-light": "#2dd4bf",
          text: "#e2e8f0",
          muted: "#94a3b8",
          accent: "#f0abfc",
        }
      },
      fontFamily: {
        display: ["'Syne'", "sans-serif"],
        body: ["'DM Sans'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      backgroundImage: {
        "aurora-gradient": "linear-gradient(135deg, #7c3aed 0%, #0d9488 100%)",
        "aurora-subtle": "linear-gradient(135deg, rgba(124,58,237,0.15) 0%, rgba(13,148,136,0.15) 100%)",
        "card-gradient": "linear-gradient(145deg, rgba(22,22,58,0.9), rgba(18,18,42,0.95))",
      },
      boxShadow: {
        aurora: "0 0 30px rgba(124,58,237,0.2), 0 0 60px rgba(13,148,136,0.1)",
        "aurora-sm": "0 0 15px rgba(124,58,237,0.15)",
        glass: "0 8px 32px rgba(0,0,0,0.4)",
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-out",
        "slide-up": "slideUp 0.4s ease-out",
        "pulse-slow": "pulse 3s ease-in-out infinite",
        shimmer: "shimmer 2s linear infinite",
      },
      keyframes: {
        fadeIn: { "0%": { opacity: 0 }, "100%": { opacity: 1 } },
        slideUp: { "0%": { opacity: 0, transform: "translateY(16px)" }, "100%": { opacity: 1, transform: "translateY(0)" } },
        shimmer: { "0%": { backgroundPosition: "-200% 0" }, "100%": { backgroundPosition: "200% 0" } },
      }
    }
  },
  plugins: []
}

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["'DM Sans'", "system-ui", "sans-serif"],
        mono: ["'DM Mono'", "monospace"],
      },
      colors: {
        navy: {
          950: "#020817",
          900: "#031226",
          800: "#071f3a",
          700: "#0a2a50",
          600: "#0d3460",
          500: "#1a4a7a",
        },
        ocean: {
          DEFAULT: "#0ea5e9",
          dark: "#0284c7",
          glow: "rgba(14,165,233,0.15)",
        },
      },
      backgroundImage: {
        "navy-gradient":
          "linear-gradient(135deg, #020817 0%, #031226 30%, #071f3a 70%, #020c1b 100%)",
      },
      boxShadow: {
        glass: "0 4px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)",
        glow: "0 0 20px rgba(59,130,246,0.15), 0 0 40px rgba(59,130,246,0.08)",
        "glow-sm": "0 0 12px rgba(59,130,246,0.2)",
        card: "0 2px 16px rgba(0,0,0,0.3)",
      },
      backdropBlur: {
        glass: "12px",
      },
      animation: {
        "count-up": "countUp 1.2s ease-out forwards",
        pulse2: "pulse2 2s ease-in-out infinite",
        shimmer: "shimmer 2s linear infinite",
        "slide-in": "slideIn 0.3s ease-out",
        "fade-in": "fadeIn 0.5s ease-out",
      },
      keyframes: {
        pulse2: {
          "0%,100%": { opacity: 1 },
          "50%": { opacity: 0.4 },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        slideIn: {
          from: { opacity: 0, transform: "translateX(-8px)" },
          to: { opacity: 1, transform: "translateX(0)" },
        },
        fadeIn: {
          from: { opacity: 0, transform: "translateY(6px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

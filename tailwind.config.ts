import type { Config } from "tailwindcss";
import typography from "@tailwindcss/typography";
import forms from "@tailwindcss/forms";

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
    extend: {
      container: { center: true, padding: { DEFAULT: "1rem", lg: "2rem" } },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "Segoe UI", "Roboto", "Helvetica", "Apple Color Emoji", "Segoe UI Emoji"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      colors: {
        brand: {
          50: "#eef7ff",
          100: "#d7ecff",
          200: "#b3dcff",
          300: "#86c6ff",
          400: "#55a7ff",
          500: "#2f87ff",
          600: "#1c66f2",
          700: "#154fcb",
          800: "#153fa1",
          900: "#16387f",
          950: "#0b214b",
        },
      },
      borderRadius: { xl: "0.9rem", "2xl": "1.25rem" },
      boxShadow: {
        soft: "0 10px 30px -12px rgba(0,0,0,.25)",
        glow: "0 0 30px rgba(14,165,233,.55)",
        card: "0 8px 24px -12px rgba(2,6,23,.35)",
      },
      backdropBlur: { xl: "16px" },
      backgroundImage: {
        "brand-gradient": "linear-gradient(135deg, #6366f1 0%, #06b6d4 50%, #22d3ee 100%)",
        "brand-radial": "radial-gradient(1200px 600px at 50% -10%, rgba(99,102,241,.20), transparent 60%), radial-gradient(1200px 600px at 110% 30%, rgba(14,165,233,.18), transparent 60%), radial-gradient(900px 500px at -10% 70%, rgba(34,211,238,.16), transparent 60%)",
      },
      keyframes: {
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-6px)" } },
        shimmer: { "0%": { backgroundPosition: "0% 50%" }, "100%": { backgroundPosition: "100% 50%" } },
        pulseGlow: {
          "0%,100%": { boxShadow: "0 0 0 rgba(34,211,238,0)" },
          "50%": { boxShadow: "0 0 40px rgba(34,211,238,.25)" },
        },
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        shimmer: "shimmer 8s ease infinite",
        pulseGlow: "pulseGlow 4s ease-in-out infinite",
      },
    },
  },
  plugins: [typography, forms],
} satisfies Config;

import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    container: { center: true, padding: { DEFAULT: "1.25rem", lg: "2rem" }, screens: { "2xl": "1320px" } },
    extend: {
      colors: {
        // Theme-aware semantic tokens (light / dark via CSS variables)
        background: token("background"),
        surface: token("surface"),
        elevated: token("elevated"),
        foreground: token("foreground"),
        muted: token("muted"),
        subtle: token("subtle"),
        line: token("line"),
        accent: token("accent"),
        // Brand palette
        ink: "#05070c",
        navy: {
          50: "#eef2f8", 100: "#d5deec", 200: "#aebdd6", 300: "#7f95b9",
          400: "#55709a", 500: "#3a557f", 600: "#2a4166", 700: "#1d2f4d",
          800: "#132239", 900: "#0c1728", 950: "#070e1a",
        },
        gold: {
          50: "#fbf7ec", 100: "#f4eacb", 200: "#e9d597", 300: "#dcbc62",
          400: "#cfa63f", 500: "#b98d2c", 600: "#9a7023", 700: "#7a5620",
          800: "#5f4320", 900: "#4f381e",
        },
        ivory: "#faf8f3",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "serif"],
      },
      boxShadow: {
        luxe: "0 30px 60px -25px rgba(5, 7, 12, 0.45)",
        gold: "0 12px 32px -12px rgba(185, 141, 44, 0.55)",
        ring: "0 0 0 1px rgba(207, 166, 63, 0.35)",
      },
      keyframes: {
        "fade-up": { "0%": { opacity: "0", transform: "translateY(24px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
        shimmer: { "0%": { backgroundPosition: "-200% 0" }, "100%": { backgroundPosition: "200% 0" } },
        marquee: { "0%": { transform: "translateX(0)" }, "100%": { transform: "translateX(-50%)" } },
        "scroll-dot": { "0%": { transform: "translateY(0)", opacity: "1" }, "100%": { transform: "translateY(14px)", opacity: "0" } },
      },
      animation: {
        "fade-up": "fade-up .9s cubic-bezier(.2,.7,.2,1) both",
        shimmer: "shimmer 6s linear infinite",
        marquee: "marquee 40s linear infinite",
        "scroll-dot": "scroll-dot 1.6s ease-in-out infinite",
      },
      transitionTimingFunction: { luxe: "cubic-bezier(.2,.7,.2,1)" },
    },
  },
  plugins: [animate],
} satisfies Config;

// --- AI-MODIFIED (2026-03-13) ---
// Purpose: shadcn/ui design system - CSS variable colors, standard min-width breakpoints, animations
const { fontFamily } = require("tailwindcss/defaultTheme")

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./pages/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        success: {
          DEFAULT: "hsl(var(--success))",
          foreground: "hsl(var(--success-foreground))",
        },
        warning: {
          DEFAULT: "hsl(var(--warning))",
          foreground: "hsl(var(--warning-foreground))",
        },
        // Legacy colors kept for non-dashboard pages
        transparentBlack20: "#000000c9",
        black40: "#423C3C",
        cream60: "#e3cfb1",
        cream90: "#edeadf",
        orange0: "#E7A627",
        blue0: "#2E4C70",
        blue1: "#1B3859",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      // --- AI-REPLACED (2026-11-03) ---
      // Reason: Rubik has no Japanese, Chinese, Korean, Thai, Hindi or Greek
      //         letters and only part of Vietnamese, so those pages fell back
      //         to whatever the visitor's system had (or empty boxes).
      // What the new code does better: public/styles/styles.scss sets
      //         --font-locale (and --font-locale-first for Vietnamese) per
      //         <html lang>; the font itself loads only on those pages
      //         (components/i18n/LocaleHead.tsx). Unset vars fall back to the
      //         old stack, so English renders exactly as before.
      // --- Original code (commented out for rollback) ---
      // fontFamily: {
      //   sans: ["Inter", "Rubik", ...fontFamily.sans],
      // },
      // --- End original code ---
      fontFamily: {
        sans: ["var(--font-locale-first, Inter)", "Rubik", "var(--font-locale, Rubik)", ...fontFamily.sans],
      },
      // --- END AI-REPLACED ---
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "fade-in": {
          from: { opacity: "0", transform: "translateY(4px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        // --- AI-MODIFIED (2026-03-14) ---
        // Purpose: checkbox pop animation for task completion
        "check-pop": {
          "0%": { transform: "scale(1)" },
          "40%": { transform: "scale(1.3)" },
          "100%": { transform: "scale(1)" },
        },
        // --- END AI-MODIFIED ---
        // --- AI-MODIFIED (2026-04-25) ---
        // Purpose: Premium polish keyframes -- save bar slide-up, modal scale-in, value pop, shimmer
        "slide-up": {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "scale-in": {
          from: { opacity: "0", transform: "scale(0.96)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
        "value-pop": {
          "0%": { transform: "scale(1)" },
          "30%": { transform: "scale(1.15)" },
          "100%": { transform: "scale(1)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        // --- END AI-MODIFIED ---
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in": "fade-in 0.3s ease-out",
        "check-pop": "check-pop 0.3s ease-out",
        // --- AI-MODIFIED (2026-04-25) ---
        // Purpose: Premium polish animation utilities
        "slide-up": "slide-up 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
        "scale-in": "scale-in 0.18s cubic-bezier(0.16, 1, 0.3, 1)",
        "value-pop": "value-pop 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
        shimmer: "shimmer 2.5s linear infinite",
        // --- END AI-MODIFIED ---
      },
    },
    screens: {
      sm: "640px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
      "2xl": "1536px",
    },
  },
  // --- AI-MODIFIED (2026-03-24) ---
  // Purpose: Added @tailwindcss/typography for prose styling in guide articles
  plugins: [require("tailwindcss-animate"), require("@tailwindcss/typography")],
  // --- END AI-MODIFIED ---
}
// --- END AI-MODIFIED ---

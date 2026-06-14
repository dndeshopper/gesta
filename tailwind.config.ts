import type { Config } from "tailwindcss";

/**
 * White Diamond · Luxury Black & Gold design system
 * Tokens mirror CSS variables in src/app/globals.css
 */
const luxurySpacing = {
  8: "var(--luxury-space-8)",
  16: "var(--luxury-space-16)",
  24: "var(--luxury-space-24)",
  32: "var(--luxury-space-32)",
  48: "var(--luxury-space-48)",
  64: "var(--luxury-space-64)",
  96: "var(--luxury-space-96)",
} as const;

export default {
  theme: {
    extend: {
      colors: {
        luxury: {
          bg: {
            primary: "var(--luxury-bg-primary)",
            secondary: "var(--luxury-bg-secondary)",
            tertiary: "var(--luxury-bg-tertiary)",
          },
          white: "var(--luxury-text-white)",
          muted: "var(--luxury-text-muted)",
        },
        gold: {
          DEFAULT: "var(--gold-classic)",
          primary: "var(--gold-primary)",
          classic: "var(--gold-classic)",
          light: "var(--gold-light)",
        },
      },
      fontFamily: {
        "luxury-serif": ["var(--font-luxury-serif)", "Georgia", "serif"],
        "luxury-sans": ["var(--font-luxury-sans)", "system-ui", "sans-serif"],
      },
      spacing: {
        luxury: luxurySpacing,
      },
      boxShadow: {
        "luxury-glow": "var(--shadow-luxury-glow)",
        "luxury-glow-sm": "var(--shadow-luxury-glow-sm)",
        "luxury-glow-lg": "var(--shadow-luxury-glow-lg)",
        "luxury-glow-text": "var(--shadow-luxury-glow-text)",
      },
      borderColor: {
        gold: "var(--gold-classic)",
        "gold-primary": "var(--gold-primary)",
        "gold-light": "var(--gold-light)",
      },
      ringColor: {
        gold: "var(--gold-classic)",
      },
    },
  },
} satisfies Config;

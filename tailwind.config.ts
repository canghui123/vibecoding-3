import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/app/**/*.{ts,tsx}",
    "./src/features/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: "hsl(var(--card))",
        "card-foreground": "hsl(var(--card-foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))"
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))"
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))"
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))"
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        success: "hsl(var(--success))",
        warning: "hsl(var(--warning))",
        danger: "hsl(var(--danger))"
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.5rem",
        "3xl": "2rem",
        "4xl": "2.5rem"
      },
      boxShadow: {
        soft: "0 12px 40px rgba(15, 23, 42, 0.06)",
        glass: "0 20px 60px rgba(15, 23, 42, 0.08)"
      },
      backdropBlur: {
        xs: "2px"
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "PingFang SC", "Hiragino Sans GB", "sans-serif"],
        mono: ["var(--font-geist-mono)", "SFMono-Regular", "monospace"]
      },
      backgroundImage: {
        "hero-grid":
          "radial-gradient(circle at top left, rgba(164, 193, 255, 0.35), transparent 28%), radial-gradient(circle at 80% 20%, rgba(255, 237, 205, 0.8), transparent 24%), linear-gradient(180deg, rgba(255,255,255,0.98), rgba(247,249,253,0.94))"
      }
    }
  },
  plugins: [require("tailwindcss-animate")]
};

export default config;

import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      // escalas por variável: no tema escuro (classe .dark no <html>) elas se invertem
      // em globals.css, então "text-ink-900" continua sendo "o texto mais forte".
      // Mesmo tema do App do Aluno (app-alunos).
      colors: {
        gold: Object.fromEntries([50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((n) => [n, `rgb(var(--gold-${n}) / <alpha-value>)`])),
        ink: Object.fromEntries([50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((n) => [n, `rgb(var(--ink-${n}) / <alpha-value>)`])),
      },
      boxShadow: {
        glass: "0 8px 32px 0 rgba(31, 38, 43, 0.08)",
        goldGlow: "0 0 0 1px rgba(212,169,79,0.35), 0 8px 24px -4px rgba(212,169,79,0.25)",
      },
      backdropBlur: {
        xs: "2px",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-400px 0" },
          "100%": { backgroundPosition: "400px 0" },
        },
      },
      animation: {
        shimmer: "shimmer 1.6s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;

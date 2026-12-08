import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "var(--ink)",
        "ink-deep": "var(--ink-deep)",
        panel: "var(--panel)",
        "panel-soft": "var(--panel-soft)",
        cream: "var(--cream)",
        "cream-dim": "var(--cream-dim)",
        flame: "var(--flame)",
        "flame-deep": "var(--flame-deep)",
        mint: "var(--mint)",
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        sans: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
    },
  },
  plugins: [],
} satisfies Config;

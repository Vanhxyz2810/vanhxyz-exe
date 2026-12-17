import type { Config } from "tailwindcss";

// Colours are CSS variables defined in app/globals.css.
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    colors: {
      transparent: "transparent",
      current: "currentColor",
      bg: "var(--bg)",
      panel: "var(--panel)",
      line: "var(--line)",
      text: "var(--text)",
      mute: "var(--mute)",
    },
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      maxWidth: { page: "78rem" },
    },
  },
  plugins: [],
};

export default config;

import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "bg-primary": "#420C0E",
        "bg-card": "#5B161A",
        "bg-card-hover": "#6E1B20",
        "accent-cream": "#F4E296",
        "text-light": "#F7F1E5",
        "border-subtle": "rgba(244, 226, 150, 0.16)",
      },
      fontFamily: {
        sans: ["var(--font-saira)", "sans-serif"],
        display: ["var(--font-saira)", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;

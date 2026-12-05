import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./hooks/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "monospace"],
      },
      colors: {
        obsidian: {
          950: "#09090B",
          900: "#0F1014",
          850: "#15161B",
          800: "#1B1C22",
          700: "#262830",
        },
        saffron: {
          400: "#F0B45B",
          500: "#E09A3E",
          600: "#C77D24",
        },
      },
    },
  },
  plugins: [],
};

export default config;

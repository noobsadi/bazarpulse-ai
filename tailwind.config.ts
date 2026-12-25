import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ["'Fraunces'", "Georgia", "serif"],
        sans: ["'Plus Jakarta Sans'", "system-ui", "sans-serif"],
      },
      colors: {
        paper: "#F7F6F2",
        ink: "#0F1A24",
        indigoBrand: "#1B3B6F",
        emeraldBrand: "#0E7C5B",
        amberBrand: "#B4690E",
        crimsonBrand: "#B8292F",
      },
    },
  },
  plugins: [],
};

export default config;

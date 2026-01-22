import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Warm, friendly palette - no casino vibes
        chip: {
          cream: "#FAF7F2",
          sand: "#E8E2D9",
          moss: "#6B7B5F",
          forest: "#3D4A36",
          bark: "#4A4039",
          ember: "#C17F59",
          rust: "#A65D3F",
        },
      },
      fontFamily: {
        sans: ["var(--font-outfit)", "system-ui", "sans-serif"],
        display: ["var(--font-fraunces)", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};

export default config;

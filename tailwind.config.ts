import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ab: {
          red: "#E30613",
          reddark: "#B8050F",
          black: "#0B0B0B",
          dark: "#1F1F1F",
          light: "#F4F4F4",
          green: "#00CB53",
          blue: "#007BFF",
        },
      },
      fontFamily: {
        display: ["var(--font-montserrat)", "sans-serif"],
        sans: ["var(--font-inter)", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;

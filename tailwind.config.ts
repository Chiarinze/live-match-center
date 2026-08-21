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
        pitch: {
          950: "#0B2117",
          900: "#0E2A1D",
          800: "#163826",
          700: "#1D4630",
        },
        turf: {
          500: "#34A65A",
          400: "#4CC172",
          300: "#7DD89A",
        },
        chalk: {
          100: "#F1F5EF",
          300: "#C7D3C9",
          500: "#8FA396",
        },
        floodlight: {
          400: "#FFC352",
          500: "#F5A623",
        },
        matchday: {
          500: "#E2483A",
          600: "#C73C30",
        },
      },
      fontFamily: {
        display: ["var(--font-display)"],
        body: ["var(--font-body)"],
        mono: ["var(--font-mono)"],
      },
      backgroundImage: {
        "pitch-vignette":
          "radial-gradient(ellipse 120% 80% at 50% -10%, rgba(52,166,90,0.16), transparent 60%)",
      },
    },
  },
  plugins: [],
};
export default config;
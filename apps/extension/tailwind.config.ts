import type { Config } from "tailwindcss";

export default {
  content: ["./entrypoints/**/*.{ts,tsx,html}", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        slateblue: "#22304a",
        sand: "#f3efe6",
        ember: "#d96b32",
        moss: "#627c55"
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Source Sans 3'", "sans-serif"]
      },
      boxShadow: {
        panel: "0 18px 40px rgba(34, 48, 74, 0.15)"
      }
    }
  },
  plugins: []
} satisfies Config;


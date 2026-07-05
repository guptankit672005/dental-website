import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#070707",
        panel: "#111111",
        lavender: "#D8B4FE",
        violet: "#C084FC"
      },
      borderRadius: {
        card: "8px"
      },
      boxShadow: {
        luxury: "0 24px 80px rgba(0,0,0,.42)"
      }
    }
  },
  plugins: []
} satisfies Config;

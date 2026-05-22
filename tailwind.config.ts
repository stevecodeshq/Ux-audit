import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        shell: {
          ink: "#141414",
          paper: "#faf8f2",
          line: "#e5dfd1",
          accent: "#ea580c",
          success: "#0f766e",
          warning: "#b45309",
          danger: "#b91c1c",
          calm: "#1d4ed8"
        }
      },
      boxShadow: {
        soft: "0 18px 40px rgba(20,20,20,0.08)"
      },
      fontFamily: {
        display: [
          "Georgia",
          "serif"
        ],
        body: [
          "Inter",
          "system-ui",
          "sans-serif"
        ],
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          "monospace"
        ]
      }
    }
  },
  plugins: []
};

export default config;

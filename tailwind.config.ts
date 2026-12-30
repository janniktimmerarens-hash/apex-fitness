import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        apex: {
          bg: "#090D12",
          panel: "#111923",
          raised: "#17222D",
          line: "#24323D",
          muted: "#8B9AA7",
          text: "#EDF5F7",
          aqua: "#38D9D0",
          aquaDark: "#123C3D",
        },
      },
      boxShadow: {
        glow: "0 0 34px rgba(56, 217, 208, 0.10)",
      },
    },
  },
  plugins: [],
};

export default config;

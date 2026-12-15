import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/data/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Sunlit Ghibli × Makoto Shinkai × A24 Palette
        cerulean: "#1B4F72",
        skybright: "#2EA7E0",
        peach: "#F4B886",
        amberretro: "#D99B26",
        emeraldLake: "#1E6B5C",
        twilight: "#1B3B6F",
        cream: "#FFF8EB",
        // Preserved subpage compatibility tokens
        midnight: "#081421",
        abyss: "#0C1C2E",
        cobalt: "#1B3B6F",
        electric: "#2EA7E0",
        ice: "#B8E2F8",
        glacial: "#FFF8EB",
        silver: "#A8B8C8",
        slate: "#475569",
        ivory: "#FFF8EB",
        ink: "#1A222B",
        stone: "#1E293B",
        sand: "#F6ECD9",
        taupe: "#9A8F7D",
        surface: "#0D1E30",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "-apple-system", "sans-serif"],
        display: [
          "var(--font-editorial-serif)",
          "Cormorant Garamond",
          "Georgia",
          "serif",
        ],
        serif: [
          "var(--font-editorial-serif)",
          "Cormorant Garamond",
          "Georgia",
          "serif",
        ],
        mono: ["var(--font-mono)", "monospace"],
        handwritten: ["Caveat", "cursive"],
      },
      fontSize: {
        "hero-monument": [
          "clamp(3rem, 7vw, 6.5rem)",
          { lineHeight: "0.96", letterSpacing: "-0.025em" },
        ],
        "display-xl": [
          "clamp(2.4rem, 5.2vw + 0.5rem, 5.25rem)",
          { lineHeight: "0.98", letterSpacing: "-0.03em" },
        ],
        "display-lg": [
          "clamp(2rem, 3.8vw + 0.4rem, 4rem)",
          { lineHeight: "1.02", letterSpacing: "-0.025em" },
        ],
        "display-md": [
          "clamp(1.5rem, 2.4vw + 0.3rem, 2.5rem)",
          { lineHeight: "1.08", letterSpacing: "-0.02em" },
        ],
        "editorial-lead": [
          "clamp(1.05rem, 0.9vw + 0.5rem, 1.3rem)",
          { lineHeight: "1.55", letterSpacing: "-0.01em" },
        ],
      },
      transitionTimingFunction: {
        editorial: "cubic-bezier(0.22, 1, 0.36, 1)",
        subtle: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      spacing: {
        "section-sm": "clamp(4rem, 7vw, 6.5rem)",
        "section-md": "clamp(5.5rem, 10vw, 9.5rem)",
        "section-lg": "clamp(7rem, 12vw, 12rem)",
      },
      borderRadius: {
        editorial: "4px",
        card: "12px",
        pill: "9999px",
      },
    },
  },
  plugins: [],
};

export default config;

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "var(--bg-canvas)",
        surface: "var(--bg-surface)",
        "surface-2": "var(--bg-surface-2)",
        line: "var(--border-line)",
        accent: "var(--accent)",
        "accent-hover": "var(--accent-hover)",
        "accent-soft": "var(--accent-soft)",
        "serif-muted": "var(--serif-muted)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "-apple-system", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
      },
      keyframes: {
        floatUp: {
          "0%": { opacity: "0", transform: "translateY(10px) scale(0.75)" },
          "15%": { opacity: "1", transform: "translateY(0px) scale(1.1)" },
          "100%": { opacity: "0", transform: "translateY(-120px) scale(1.35)" },
        },
      },
      animation: {
        "float-up": "floatUp 2.1s cubic-bezier(0.22, 1, 0.36, 1) forwards",
      },
    },
  },
  plugins: [],
};

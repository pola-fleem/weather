/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["Hanken Grotesk", "system-ui", "sans-serif"] },
      colors: { ink2: "var(--ink-2)", ink3: "var(--ink-3)", line: "var(--line)", warm: "var(--warm)", cool: "var(--cool)" },
    },
  },
  plugins: [],
};

import colors from "tailwindcss/colors";

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    fontFamily: {
      sans: ["system-ui", "Segoe UI", "sans-serif"],
    },
    extend: {
      fontSize: {
        xs: ["0.75rem", "1rem"],
        sm: ["0.875rem", "1.25rem"],
        base: ["1rem", "1.5rem"],
        lg: ["1.125rem", "1.625rem"],
      },
      colors: {
        slate: { ...colors.slate, 50: "#f5f7fc", 100: "#ebeff7", 200: "#dce3f0" },
        canvas: "#f1f4fb",
        surface: "#ffffff",
        ink: "#19243a",
        muted: "#475569",
        line: "#dce3f0",
        field: "#7b879b",
        primary: { DEFAULT: "#4247a5", hover: "#333785", soft: "#edf0ff" },
        success: { DEFAULT: "#166534", soft: "#dcfce7" },
        warning: { DEFAULT: "#854d0e", soft: "#fef3c7" },
        danger: { DEFAULT: "#a61b43", soft: "#ffe4ec" },
      },
    },
  },
  plugins: [],
};

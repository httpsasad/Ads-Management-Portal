/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        lightBg: "#f8fafc",
        lightSurface: "#ffffff",
        lightBorder: "#e2e8f0",
        brandPrimary: "#4f46e5",    // Indigo (Primary)
        brandSecondary: "#0d9488",  // Teal (Secondary)
        brandAccent: "#f59e0b",     // Amber (Accent 3)
        textDark: "#0f172a",
        textMuted: "#64748b"
      },
    },
  },
  plugins: [],
};

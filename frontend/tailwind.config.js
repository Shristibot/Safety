/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#6d28d9", // Vibrant Purple
        secondary: "#10b981", // Emerald Green for safety
        dark: "#1e293b",
        light: "#f8fafc",
        danger: "#ef4444"
      }
    },
  },
  plugins: [],
}

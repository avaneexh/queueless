/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        shell: "#F8F4EC",
        paper: "#FFFCF8",
        ink: "#102A3A",
        blue: {
          50: "#E9F7FC",
          100: "#D3F0FA",
          500: "#1187B5",
          700: "#0F5D7A",
          900: "#0A3244",
        },
        orange: {
          100: "#FFE1BF",
          300: "#FFB868",
          500: "#F38B2A",
          700: "#C25C06",
        },
      },
      boxShadow: {
        soft: "0 20px 50px rgba(16, 42, 58, 0.08)",
      },
      fontFamily: {
        heading: ['"Outfit"', "ui-sans-serif", "system-ui"],
        body: ['"Instrument Sans"', "ui-sans-serif", "system-ui"],
      },
      backgroundImage: {
        hero: "radial-gradient(circle at top left, rgba(17, 135, 181, 0.18), transparent 42%), radial-gradient(circle at bottom right, rgba(243, 139, 42, 0.2), transparent 38%)",
      },
    },
  },
  plugins: [],
};


import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./pages/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          900: "#0B3F37",
          700: "#0E6F5F",
          600: "#0FA380",
          400: "#34D399"
        },
        ink: {
          900: "#0B3F37"
        },
        bg: {
          soft: "#F7F4EE"
        }
      },
      borderRadius: {
        xl: "16px"
      },
      boxShadow: {
        soft: "0 16px 40px rgba(15, 163, 128, 0.15)"
      }
    }
  },
  plugins: []
};

export default config;

import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      letterSpacing: {
        tighter: '-0.04em',
        tight: '-0.02em',
        normal: '0em',
      },
      boxShadow: {
        'uber-hover': '0 4px 16px rgba(0, 0, 0, 0.12)',
        'uber-focus': '0 0 0 2px black',
        'uber-card': '0 2px 8px rgba(0, 0, 0, 0.08)',
      },
      colors: {
        uber: {
          black: '#000000',
          white: '#ffffff',
          gray100: '#f6f6f6',
          gray200: '#eeeeee',
          gray300: '#e2e2e2',
          gray400: '#afafaf',
          gray500: '#545454',
          gray600: '#333333',
        }
      }
    },
  },
  plugins: [],
};

export default config;

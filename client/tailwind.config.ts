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
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'scale-in': {
          from: { opacity: '0', transform: 'scale(1.06)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        'grow-y': {
          from: { transform: 'scaleY(0)' },
          to: { transform: 'scaleY(1)' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(1)', opacity: '0.55' },
          '100%': { transform: 'scale(2.6)', opacity: '0' },
        },
      },
      animation: {
        // CSS (not JS) entrance animations so above-the-fold content animates
        // even before hydration. Use with [animation-delay:...] for staggering.
        'fade-up': 'fade-up 0.7s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fade-in 0.35s ease-out both',
        'scale-in': 'scale-in 1s cubic-bezier(0.22, 1, 0.36, 1) both',
        'grow-y': 'grow-y 0.6s cubic-bezier(0.22, 1, 0.36, 1) both',
        'pulse-ring': 'pulse-ring 1.8s cubic-bezier(0, 0, 0.2, 1) infinite',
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

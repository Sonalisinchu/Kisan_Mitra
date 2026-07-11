/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        earth: {
          terracotta: '#B5651D', // Primary Soil
          sand: '#DDB892',       // Secondary Sand
          cream: '#F5F1E8',      // Cream Background
        },
        sky: {
          deepGreen: '#2D5A27',  // Deep Leaf Green
          lightGreen: '#6B9E5E', // Light Green
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        'organic': '0 10px 25px -5px rgba(45, 90, 39, 0.1), 0 8px 20px -6px rgba(181, 101, 29, 0.08)',
        'premium': '0 20px 40px -15px rgba(45, 90, 39, 0.15)',
        'soft': '0 4px 20px 0 rgba(0, 0, 0, 0.05)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
        'float-delayed': 'float 6s ease-in-out infinite 3s',
        'scan': 'scan 2s linear infinite',
        'hero-float': 'heroFloat 4s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        heroFloat: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        scan: {
          '0%': { top: '0%' },
          '50%': { top: '100%' },
          '100%': { top: '0%' },
        }
      }
    },
  },
  plugins: [],
}

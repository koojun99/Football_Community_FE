/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          blue: '#2563EB',
          'blue-hover': '#1D4ED8',
          'blue-light': '#DBEAFE',
        },
        background: {
          white: '#FFFFFF',
          gray: '#F9FAFB',
        },
        text: {
          primary: '#111827',
          secondary: '#6B7280',
        },
        border: {
          color: '#E5E7EB',
        },
      },
    },
  },
  plugins: [],
}


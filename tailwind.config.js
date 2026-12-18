/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eefbf7', 100: '#d5f5ec', 200: '#aeead9', 300: '#79d8c0',
          400: '#43bda2', 500: '#1fa389', 600: '#12866f', 700: '#0f6b5b',
          800: '#0f5549', 900: '#0e463e',
        },
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
};
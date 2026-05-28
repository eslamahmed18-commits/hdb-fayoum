/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        hdb: {
          green: '#A4C639',
          'green-dark': '#6D9228',
          'green-darker': '#5A7A22',
          'green-deep': '#4A6620',
          'green-light': '#8BAB2F',
          'green-soft': '#C5D88A',
          gray: '#58595B',
          'gray-light': '#6D6E71',
          bg: '#6D9228'
        }
      },
      fontFamily: {
        sans: ['Segoe UI', 'Tahoma', 'Arial', 'sans-serif']
      }
    }
  },
  plugins: []
}

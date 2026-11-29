/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        nunito: ['Nunito', 'sans-serif'],
      },
      keyframes: {
        'bounce-in': {
          '0%':   { transform: 'scale(0.6)', opacity: '0' },
          '60%':  { transform: 'scale(1.08)', opacity: '1' },
          '100%': { transform: 'scale(1)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
        orbit: {
          from: { transform: 'rotate(0deg)' },
          to:   { transform: 'rotate(360deg)' },
        },
        'orbit-reverse': {
          from: { transform: 'rotate(0deg)' },
          to:   { transform: 'rotate(-360deg)' },
        },
      },
      animation: {
        'bounce-in':     'bounce-in 0.4s cubic-bezier(0.34,1.56,0.64,1) both',
        'fade-in':       'fade-in 0.25s ease both',
        orbit:           'orbit 3s linear infinite',
        'orbit-reverse': 'orbit-reverse 4s linear infinite',
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './src/**/*.{html,js}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['Fira Code', 'monospace'],
      },
      colors: {
        slateBlack: '#050507',
        cardObsidian: '#0a0a0f',
        goldAccent: '#f59e0b',
        emeraldAccent: '#10b981',
        skyBlue: '#38bdf8',
      },
      animation: {
        'subtle-pulse': 'subtle-pulse 4s infinite ease-in-out',
      },
      keyframes: {
        'subtle-pulse': {
          '0%, 100%': { opacity: '0.3', transform: 'scale(1)' },
          '50%': { opacity: '0.6', transform: 'scale(1.05)' },
        },
      },
    },
  },
  plugins: [],
};

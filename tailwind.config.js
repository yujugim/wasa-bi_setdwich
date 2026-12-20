/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#0e1a33',
          900: '#16274c',
          800: '#1f3564',
          700: '#2b457d',
        },
        yellow: {
          400: '#ffd15c',
          500: '#ffb703',
        },
      },
      fontFamily: {
        display: ['memomentKkukKkuk', 'Jua', 'Nunito', 'sans-serif'],
        body: ['memomentKkukKkuk', 'Gowun Dodum', 'Nunito', 'sans-serif'],
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        swing: {
          '0%, 100%': { transform: 'rotate(-1.6deg)' },
          '50%': { transform: 'rotate(1.6deg)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        popIn: {
          '0%': { opacity: '0', transform: 'translateY(14px) scale(0.95)' },
          '65%': { opacity: '1', transform: 'translateY(-3px) scale(1.01)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
      },
      animation: {
        float: 'float 3.6s ease-in-out infinite',
        swing: 'swing 4.5s ease-in-out infinite',
        'fade-in': 'fadeIn 0.6s ease-out both',
        'pop-in': 'popIn 0.38s cubic-bezier(0.22, 1, 0.36, 1) both',
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './lib/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        void: '#060a13',
        slate: {
          850: '#0c1220',
          950: '#080d18',
        },
        cyan: {
          400: '#00d4ff',
          500: '#00b8e6',
          600: '#0090ff',
        },
        danger: '#ff3b5c',
        warning: '#ffb020',
        success: '#00e68a',
      },
      fontFamily: {
        display: ['Outfit', 'sans-serif'],
        body: ['DM Sans', 'sans-serif'],
        mono: ['Fira Code', 'monospace'],
      },
      backdropBlur: {
        '2xl': '40px',
      },
      animation: {
        'glow': 'glow 3s ease-in-out infinite',
        'float': 'float 8s ease-in-out infinite',
        'scan': 'scan 1.5s linear infinite',
        'fade-in': 'fadeIn 0.5s ease both',
        'slide-up': 'slideUp 0.5s ease both',
        'slide-in': 'slideIn 0.4s ease both',
        'pulse-dot': 'pulseDot 2s ease infinite',
        'gradient': 'gradientMove 6s ease infinite',
      },
      keyframes: {
        glow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(0,212,255,0.3)' },
          '50%': { boxShadow: '0 0 40px rgba(0,212,255,0.3), 0 0 60px rgba(0,212,255,0.1)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        scan: {
          '0%': { top: '-2px' },
          '100%': { top: '100%' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(20px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        slideIn: {
          from: { opacity: '0', transform: 'translateX(-20px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        pulseDot: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.4' },
        },
        gradientMove: {
          '0%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0% 50%' },
        },
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
};

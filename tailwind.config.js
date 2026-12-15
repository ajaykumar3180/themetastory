/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#FAF8FC',
        'canvas-soft': '#F2EFF7',
        surface: '#FFFFFF',
        ink: {
          DEFAULT: '#190B28',
          soft: '#2D1B42',
        },
        slate: {
          warm: '#574E63',
          muted: '#7B7287',
        },
        blaze: {
          DEFAULT: '#0A43B8',
          hover: '#073393',
          soft: '#EAF3FF',
          border: 'rgba(10, 67, 184, 0.28)',
        },
        limepunch: {
          DEFAULT: '#D4F93E',
          hover: '#C5EB2B',
          soft: '#F4FCD4',
        },
        emerald: {
          DEFAULT: '#059669',
          light: '#10B981',
          soft: '#ECFDF5',
        },
        crimson: {
          DEFAULT: '#DC2626',
          light: '#EF4444',
          soft: '#FEF2F2',
        },
      },
      fontFamily: {
        display: ['Roboto', 'system-ui', 'sans-serif'],
        sans: ['Roboto', 'system-ui', 'sans-serif'],
        mono: ['"Roboto Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      boxShadow: {
        editorial: '0 20px 50px -18px rgba(25, 11, 40, 0.14)',
        'editorial-lg': '0 28px 65px -18px rgba(25, 11, 40, 0.22)',
        sticker: '0 14px 32px -10px rgba(25, 11, 40, 0.18)',
        blaze: '0 4px 0 0 #E5B946, 0 0 0 1px rgba(229, 185, 70, 0.75), inset 0 1px 0 0 rgba(255, 248, 214, 0.32)',
        limepunch: '0 14px 32px -8px rgba(212, 249, 62, 0.45)',
        emerald: '0 14px 32px -10px rgba(5, 150, 105, 0.22)',
        crimson: '0 14px 32px -10px rgba(220, 38, 38, 0.22)',
      },
      keyframes: {
        'marquee-scroll': {
          '0%': { transform: 'translate3d(0%, 0, 0)' },
          '100%': { transform: 'translate3d(-50%, 0, 0)' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.95)', opacity: '0.65' },
          '70%': { transform: 'scale(1.4)', opacity: '0' },
          '100%': { transform: 'scale(1.4)', opacity: '0' },
        },
        'float-subtle': {
          '0%, 100%': { transform: 'translate3d(0, 0px, 0)' },
          '50%': { transform: 'translate3d(0, -7px, 0)' },
        },
      },
      animation: {
        marquee: 'marquee-scroll 32s linear infinite',
        'pulse-ring': 'pulse-ring 2.2s cubic-bezier(0.24, 0, 0.38, 1) infinite',
        'float-subtle': 'float-subtle 5.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

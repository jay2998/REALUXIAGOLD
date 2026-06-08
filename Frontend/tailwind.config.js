/** @type {import('tailwindcss').Config} */
import plugin from 'tailwindcss/plugin';

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#e6f7f8',
          100: '#b3e8ea',
          200: '#80d9dc',
          300: '#4dcacd',
          400: '#26bbbf',
          500: '#002f34',
          600: '#00262a',
          700: '#001d20',
          800: '#001416',
          900: '#000b0c',
        },
        accent: {
          gold: '#D4AF37',
          platinum: '#E5E4E2',
          teal: '#D4AF37',
        },
        theme: {
          bg: 'var(--theme-bg-color)',
          text: 'var(--theme-text-color)',
          nav: 'var(--theme-nav-color)',
          border: 'var(--theme-border-color)',
        }
      },
      fontFamily: {
        outfit: ['Outfit', 'sans-serif'],
        inter: ['Inter', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'blur-in': 'blurIn 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        blurIn: {
          '0%': { filter: 'blur(10px)', opacity: '0' },
          '100%': { filter: 'blur(0)', opacity: '1' },
        }
      }
    },
  },
  plugins: [
    plugin(function({ addBase, addComponents, addUtilities, theme }) {
      addBase({
        ':root': {
          '--theme-bg-color': theme('colors.white'),
          '--theme-text-color': theme('colors.slate.800'),
          '--theme-nav-color': theme('colors.white'),
          '--theme-border-color': theme('colors.slate.200'),
        },
      });

      addComponents({
        '.btn-primary': {
          '@apply inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-bold text-white bg-accent-teal hover:bg-yellow-600 transition-all duration-200': {},
          '&:disabled': {
            '@apply opacity-50 cursor-not-allowed': {},
          },
        },
        '.btn-primary:hover': {
          'box-shadow': '0 2px 8px rgba(212, 175, 55, 0.4)',
        },
        '.btn-secondary': {
          '@apply inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-bold text-slate-700 border border-slate-300 bg-white hover:bg-slate-50 transition-all duration-200': {},
          '&:disabled': {
            '@apply opacity-50 cursor-not-allowed': {},
          },
        },
        '.btn-danger': {
          '@apply inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-bold text-white bg-rose-500 hover:bg-rose-600 transition-all duration-200': {},
          '&:disabled': {
            '@apply opacity-50 cursor-not-allowed': {},
          },
        },
        '.btn-outline': {
          '@apply inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-bold text-primary-500 border-2 border-primary-500 bg-white hover:bg-primary-50 transition-all duration-200': {},
        },
        '.btn-loading': {
          '@apply opacity-70 cursor-not-allowed': {},
        },
        '.input-field': {
          '@apply w-full py-3 px-4 rounded-lg bg-white border border-slate-300 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-accent-teal focus:border-accent-teal transition-all duration-200': {},
        },
      });

      addUtilities({
        '.card': {
          '@apply bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-200': {},
        },
        '.smooth-transition': {
          '@apply transition-all duration-300 ease-in-out': {},
        },
        '.custom-scrollbar': {
          '&::-webkit-scrollbar': {
            '@apply w-2': {},
          },
          '&::-webkit-scrollbar-track': {
            '@apply bg-slate-100 rounded-full': {},
          },
          '&::-webkit-scrollbar-thumb': {
            '@apply bg-slate-300 rounded-full hover:bg-slate-400': {},
          },
        },
        '.break-words': {
          'word-break': 'break-word',
          'overflow-wrap': 'break-word',
        },
        '.no-scrollbar': {
          '-ms-overflow-style': 'none',
          'scrollbar-width': 'none',
          '&::-webkit-scrollbar': {
            display: 'none',
          },
        },
        '.line-clamp-2': {
          'overflow': 'hidden',
          'display': '-webkit-box',
          '-webkit-box-orient': 'vertical',
          '-webkit-line-clamp': '2',
        },
        '.line-clamp-3': {
          'overflow': 'hidden',
          'display': '-webkit-box',
          '-webkit-box-orient': 'vertical',
          '-webkit-line-clamp': '3',
        },
        '.text-balance': {
          'text-wrap': 'balance',
        },
        '.bg-chat-pattern': {
          'background-image': 'url("https://www.transparenttextures.com/patterns/white-diamond.png")',
          'background-size': 'auto',
          'background-repeat': 'repeat',
        }
      });
    }),
  ],
}

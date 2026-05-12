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
          50: '#eef2ff', // Lighter blue
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#1e3a8a', // Royal Blue
          900: '#1e3a8a', // Royal Blue
          950: '#172554', // Darker Royal Blue
        },
        accent: {
          gold: '#D4AF37',
          platinum: '#E5E4E2',
        },
        theme: { // New theme-specific colors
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
      // Base styles for theme variants (CSS variables)
      addBase({
        ':root[data-theme-variant="navyGold"]': {
          '--theme-bg-color': theme('colors.primary.950'),
          '--theme-text-color': theme('colors.slate.300'),
          '--theme-nav-color': theme('colors.primary.950'),
          '--theme-border-color': theme('colors.slate.800'),
        },
        ':root[data-theme-variant="whiteGold"]': {
          '--theme-bg-color': theme('colors.white'),
          '--theme-text-color': theme('colors.slate.800'),
          '--theme-nav-color': theme('colors.white'),
          '--theme-border-color': theme('colors.slate.200'),
        },
        // Fallback for data-theme="dark" / "light" for compatibility
        ':root[data-theme="dark"]': {
          '--theme-bg-color': theme('colors.primary.950'),
          '--theme-text-color': theme('colors.slate.300'),
          '--theme-nav-color': theme('colors.primary.950'),
          '--theme-border-color': theme('colors.slate.800'),
        },
        ':root[data-theme="light"]': {
          '--theme-bg-color': theme('colors.white'),
          '--theme-text-color': theme('colors.slate.800'),
          '--theme-nav-color': theme('colors.white'),
          '--theme-border-color': theme('colors.slate.200'),
        },
      });

      // Reusable button variants
      addComponents({
        '.btn-primary': {
          '@apply inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-white bg-primary-600 hover:bg-primary-700 transition-all duration-300 shadow-lg shadow-primary-600/30': {},
          '&:disabled': {
            '@apply opacity-50 cursor-not-allowed': {},
          },
        },
        '.btn-secondary': {
          '@apply inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-slate-300 border border-slate-700 bg-slate-800 hover:bg-slate-700 hover:border-slate-600 transition-all duration-300': {},
          '&:disabled': {
            '@apply opacity-50 cursor-not-allowed': {},
          },
        },
        '.btn-danger': {
          '@apply inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-white bg-rose-600 hover:bg-rose-700 transition-all duration-300 shadow-lg shadow-rose-600/30': {},
          '&:disabled': {
            '@apply opacity-50 cursor-not-allowed': {},
          },
        },
        '.btn-loading': {
          '@apply opacity-70 cursor-not-allowed': {},
        },
      });

      // Utility classes
      addUtilities({
        '.glass-card': {
          '@apply bg-slate-900/40 backdrop-blur-xl border border-slate-800 rounded-3xl': {},
        },
        '.premium-gradient-text': {
          '@apply bg-gradient-to-r from-primary-400 to-accent-gold text-transparent bg-clip-text': {},
        },
        '.smooth-transition': {
          '@apply transition-all duration-300 ease-in-out': {},
        },
        '.shadow-gold': {
          'box-shadow': '0 0 15px rgba(212, 175, 55, 0.4), 0 0 30px rgba(212, 175, 55, 0.2)',
        },
        '.input-field': {
          '@apply w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200': {},
        },
        '.custom-scrollbar': {
          '&::-webkit-scrollbar': {
            '@apply w-2': {},
          },
          '&::-webkit-scrollbar-track': {
            '@apply bg-slate-900 rounded-full': {},
          },
          '&::-webkit-scrollbar-thumb': {
            '@apply bg-slate-700 rounded-full hover:bg-slate-600': {},
          },
        },
        '.bg-chat-pattern': {
          'background-image': 'url("https://www.transparenttextures.com/patterns/dark-denim.png")',
          'background-size': 'auto',
          'background-repeat': 'repeat',
        }
      });
    }),
  ],
}

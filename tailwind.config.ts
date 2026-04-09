import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        calendar: {
          primary: '#0066cc',
          accent: '#ff6b6b',
          light: '#f0f4f8',
          dark: '#1a1a2e',
        },
        glass: {
          light: 'rgba(255, 255, 255, 0.1)',
          lighter: 'rgba(255, 255, 255, 0.05)',
          dark: 'rgba(0, 0, 0, 0.3)',
          darker: 'rgba(0, 0, 0, 0.5)',
        },
      },
      fontFamily: {
        'script': ['var(--font-script)', 'serif'],
        'serif': ['var(--font-serif)', 'serif'],
        'sans': ['var(--font-sans)', 'sans-serif'],
      },
      animation: {
        flip: 'flip 0.6s ease-in-out',
        bounce: 'bounce 0.5s ease-in-out',
        confetti: 'confetti 2s ease-out forwards',
        shimmer: 'shimmer 2s infinite',
        pulse: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'ripple': 'ripple 0.6s ease-out',
        'beam-in': 'beam-in 0.5s ease-out',
        'slide-down': 'slide-down 0.5s ease-out',
        'fade-in': 'fade-in 0.3s ease-out',
        'spin-slow': 'spin 3s linear infinite',
      },
      keyframes: {
        flip: {
          '0%': { transform: 'rotateY(0deg)' },
          '100%': { transform: 'rotateY(360deg)' },
        },
        confetti: {
          '0%': {
            opacity: '1',
            transform: 'translateY(0) rotate(0deg)',
          },
          '100%': {
            opacity: '0',
            transform: 'translateY(800px) rotate(720deg)',
          },
        },
        shimmer: {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
        'pulse-glow': {
          '0%, 100%': {
            boxShadow: '0 0 20px rgba(124, 58, 237, 0.5), 0 0 40px rgba(59, 130, 246, 0.3)',
          },
          '50%': {
            boxShadow: '0 0 40px rgba(124, 58, 237, 0.8), 0 0 80px rgba(59, 130, 246, 0.6)',
          },
        },
        'ripple': {
          '0%': {
            transform: 'scale(0)',
            opacity: '0.6',
          },
          '100%': {
            transform: 'scale(2.5)',
            opacity: '0',
          },
        },
        'beam-in': {
          '0%': {
            transform: 'translateY(-100%) scale(0.8)',
            opacity: '0',
          },
          '50%': {
            opacity: '1',
          },
          '100%': {
            transform: 'translateY(0) scale(1)',
            opacity: '1',
          },
        },
        'slide-down': {
          '0%': {
            transform: 'translateY(-20px)',
            opacity: '0',
          },
          '100%': {
            transform: 'translateY(0)',
            opacity: '1',
          },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
        'glass-lg': '0 8px 32px 0 rgba(31, 38, 135, 0.5)',
        'glow-purple': '0 0 20px rgba(124, 58, 237, 0.5)',
        'glow-blue': '0 0 20px rgba(59, 130, 246, 0.5)',
        'glow-teal': '0 0 20px rgba(20, 184, 166, 0.5)',
        'glow-pink': '0 0 20px rgba(236, 72, 153, 0.5)',
      },
      perspective: {
        1000: '1000px',
      },
    },
  },
  plugins: [],
}
export default config

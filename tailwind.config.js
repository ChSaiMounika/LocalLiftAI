/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f4f6f9',
          100: '#e6ebf2',
          200: '#cbd7e6',
          300: '#a3b9d3',
          400: '#7395bb',
          500: '#4d76a3',
          600: '#3a5d86',
          700: '#2f4a6d',
          800: '#293f5b',
          900: '#1b2a41',
          950: '#111a2a',
        },
        teal: {
          50: '#effaf9',
          100: '#d7f2f1',
          200: '#b0e6e5',
          300: '#7ad4d3',
          400: '#43baba',
          500: '#279e9f',
          600: '#1e7f81',
          700: '#1c6667',
          800: '#1c5253',
          900: '#1b4445',
        },
        leaf: {
          50: '#f2fbf3',
          100: '#e0f6e2',
          200: '#c2ebc7',
          300: '#96d89e',
          400: '#64bd71',
          500: '#42a252',
          600: '#308241',
          700: '#276736',
          800: '#21522d',
          900: '#1c4327',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 2px 16px -4px rgba(17, 26, 42, 0.08)',
        card: '0 8px 28px -12px rgba(17, 26, 42, 0.18)',
        lift: '0 16px 40px -16px rgba(23, 130, 131, 0.28)',
      },
      animation: {
        'fade-up': 'fadeUp 0.5s ease both',
        'pulse-ring': 'pulseRing 1.6s ease-out infinite',
        waveform: 'waveform 1.1s ease-in-out infinite',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseRing: {
          '0%': { transform: 'scale(1)', opacity: '0.5' },
          '100%': { transform: 'scale(1.9)', opacity: '0' },
        },
        waveform: {
          '0%, 100%': { transform: 'scaleY(0.35)' },
          '50%': { transform: 'scaleY(1)' },
        },
      },
    },
  },
  plugins: [],
};

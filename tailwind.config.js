/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        aura: {
          bg: '#FAF9F6',       // Warm White / Ivory
          text: '#1C1C1C',     // Charcoal Text
          beige: '#E6DFD3',    // Soft Beige / Sand
          beigeLight: '#F5F2EB', // Very light sand
          beigeDark: '#C7BBA5',  // Warm Sand Accent
          gray: '#F3F2EE',      // Warm Gray
          accent: '#796E58',    // Muted olive-rust / dark brown accent
          gold: '#C5A880',      // Muted Gold
          danger: '#A94442',    // Deep rust-red
          success: '#5F7D67',   // Muted sage green
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        serif: ['Playfair Display', 'serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-out forwards',
        'slide-up': 'slideUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'slide-down': 'slideDown 0.4s ease-out forwards',
        'fade-in-delayed': 'fadeIn 0.6s ease-out 0.2s forwards',
        'shimmer': 'shimmer 1.5s infinite linear',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(30px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideDown: {
          '0%': { opacity: '0', transform: 'translateY(-10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        }
      }
    },
  },
  plugins: [],
}

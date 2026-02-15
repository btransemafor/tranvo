/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cosmic: {
          'deep': '#0a0a1f', // Main dark bg
          'nebula-light': '#1a0f2e', // Lighter nebula
          'nebula-rich': '#2e1a47', // Rich purple nebula
          'accent-violet': '#a78bfa',
          'accent-fuchsia': '#c026d3',
          'accent-gold': '#facc15',
        }
      },
      backgroundImage: {
        'cosmic-gradient': 'linear-gradient(to bottom right, #0a0a1f, #1a0f2e, #2e1a47)',
        'cosmic-radial': 'radial-gradient(circle at center, #2e1a47 0%, #1a0f2e 40%, #0a0a1f 100%)',
      },
      fontFamily: {
        'fraunces': ['Fraunces', 'serif'],
        'playfair': ['"Playfair Display"', 'serif'],
        'cinzel': ['Cinzel', 'serif'],
        'cinzel-dec': ['"Cinzel Decorative"', 'serif'],
        'inter': ['Inter', 'sans-serif'],
        'jakarta': ['"Plus Jakarta Sans"', 'sans-serif'],
        'garamond': ['"EB Garamond"', 'serif'],
        'crimson': ['"Crimson Text"', 'serif'],
        'space-grotesk': ['"Space Grotesk"', 'sans-serif'],
        'mystical': ['Cinzel', 'serif'], // Alias for semantic usage
      },
      boxShadow: {
        'cosmic-glow': '0 0 25px rgba(167, 139, 250, 0.4)', // Violet glow
        'cosmic-glow-lg': '0 0 60px rgba(192, 38, 211, 0.3)', // Fuchsia strong glow
        'sacred-glow': '0 0 15px rgba(250, 204, 21, 0.3)', // Gold glow
      },
      animation: {
        'float-slow': 'float 8s ease-in-out infinite',
        'pulse-slow': 'pulse 6s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin-slow': 'spin 20s linear infinite',
      }
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
};

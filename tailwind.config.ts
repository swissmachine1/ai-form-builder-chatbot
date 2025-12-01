/** @type {import('tailwindcss').Config} */

module.exports = {
  darkMode: 'class',
  content: [
    "./index.html",
    "./index.tsx",
    "./App.tsx",
    "./app/**/*.{js,ts,jsx,tsx,css}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./pages/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        // Ultra Premium Dark Palette
        page: '#0A0A0A',       // Deepest Black
        surface: '#141414',    // Card Background
        panel: '#111111',      // Sidebar / Secondary Panels
        
        // Borders - Ultra Subtle
        borderSubtle: 'rgba(255,255,255,0.06)',
        borderHighlight: 'rgba(255,255,255,0.12)',
        
        // Typography
        textMain: '#EDEDED',    // Almost White
        textSecondary: '#A1A1AA', // Zinc 400
        textTertiary: '#52525B',  // Zinc 600

        // Accents (Minimal)
        accent: {
          primary: '#EDEDED',   // White for primary actions
          hover: '#FAFAFA',     // Zinc 50
          blue: '#3B82F6',      // Subtle blue for focus
        },
        
        // Surface Highlights
        surfaceHighlight: '#1C1C1C',
      },
      boxShadow: {
        'glass': '0 0 0 1px rgba(255,255,255,0.05), 0 1px 2px rgba(0,0,0,0.2)',
        'card': '0 0 0 1px rgba(255,255,255,0.04), 0 2px 4px rgba(0,0,0,0.2)',
        'card-hover': '0 0 0 1px rgba(255,255,255,0.1), 0 8px 20px -4px rgba(0,0,0,0.4)',
        'modal': '0 0 0 1px rgba(255,255,255,0.08), 0 24px 48px -12px rgba(0,0,0,0.7)',
        'glow': '0 0 24px -8px rgba(255, 255, 255, 0.08)',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out forwards',
        'slide-up': 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        }
      }
    },
  },
  plugins: [],
}
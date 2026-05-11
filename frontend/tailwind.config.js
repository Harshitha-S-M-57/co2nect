/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#10302a',
        mint: '#eaf8ef',
        fern: '#1c8a51',
        moss: '#2f6a4f',
        sea: '#31c2ad',
        sand: '#f6f5ef'
      },
      boxShadow: {
        soft: '0 20px 50px rgba(8, 49, 31, 0.12)',
        glow: '0 18px 40px rgba(49, 194, 173, 0.22)'
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"Manrope"', 'sans-serif']
      },
      backgroundImage: {
        'hero-radial': 'radial-gradient(circle at top left, rgba(49,194,173,0.16), transparent 32%), radial-gradient(circle at bottom right, rgba(28,138,81,0.12), transparent 30%)',
        'panel-radial': 'linear-gradient(135deg, rgba(255,255,255,0.95), rgba(238,249,244,0.9))'
      }
    }
  },
  plugins: []
};

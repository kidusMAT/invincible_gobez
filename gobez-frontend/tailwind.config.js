/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        bg:      '#080808',
        surface: '#0f0f0f',
        card:    '#0c0c0c',
        border:  '#1e1e1e',
        muted:   '#2a2a2a',
        dim:     '#444',
        subtle:  '#555',
        base:    '#888',
        light:   '#ccc',
        bright:  '#f0f0f0',
        red:     '#ff3b3b',
      },
      letterSpacing: {
        widest2: '0.2em',
        widest3: '0.3em',
      },
      fontFamily: {
        sans: ['system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

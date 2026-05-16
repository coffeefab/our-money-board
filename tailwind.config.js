/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F5EFE6',
        'paper-soft': '#EFE7DA',
        'paper-deep': '#E9DFCC',
        ink: '#1F1B16',
        'ink-soft': '#6B5F52',
        'ink-faint': '#A89B89',
        accent: '#B5573A',
        'accent-deep': '#923F25',
        'accent-soft': '#E8D3C7',
        sage: '#7A8C6B',
        'sage-soft': '#D5DCC9',
        clay: '#C8956D',
        hairline: '#D9CFC0'
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['"Inter Tight"', 'system-ui', 'sans-serif']
      },
      borderRadius: {
        '2xl': '1.25rem',
        '3xl': '1.75rem'
      },
      boxShadow: {
        sheet: '0 -8px 32px -8px rgba(31, 27, 22, 0.18)'
      }
    }
  },
  plugins: []
}

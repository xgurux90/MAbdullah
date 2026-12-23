/** Tailwind build for the static pages. Run `npm run build` after editing HTML classes. */
module.exports = {
    content: ['./*.html'],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Barlow', 'sans-serif'],
                display: ['"Barlow Condensed"', 'Barlow', 'sans-serif'],
            },
            // Small accent text switches shade with its background, see --ember-text in src/index.css
            textColor: {
                ember: 'var(--ember-text)',
                fire: 'var(--fire-text)',
            },
            colors: {
                ember: '#ff6a1a',
                fire: '#e5262f',
                off: '#f4f1eb',
                steel: {
                    300: '#c9ccd1',
                    400: '#9aa0a8',
                    500: '#5b6069',
                    600: '#454a52',
                    700: '#2a2e35',
                    800: '#1d2025',
                    900: '#141619',
                }
            }
        }
    }
}

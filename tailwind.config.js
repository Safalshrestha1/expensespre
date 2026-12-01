/** ExpenseFlow design tokens. Colors resolve to CSS variables (see src/index.css) so light/dark share one class set. */
const c = (v) => `rgb(var(--${v}) / <alpha-value>)`

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        canvas: c('canvas'),          // page background
        surface: c('surface'),        // cards, popovers, inputs
        sunken: c('sunken'),          // hover / subtle fills
        sidebar: c('sidebar'),        // midnight navy
        ink: c('ink'),                // text primary
        muted: c('muted'),            // text secondary
        line: c('line'),              // borders
        accent: c('accent'),          // violet tuned for dark surfaces
        primary: { DEFAULT: c('primary'), soft: c('primary-soft'), ink: c('primary-ink') },
        secondary: c('secondary'),
        success: { DEFAULT: c('success'), soft: c('success-soft') },
        warning: { DEFAULT: c('warning'), soft: c('warning-soft') },
        danger: { DEFAULT: c('danger'), soft: c('danger-soft') },
      },
      fontFamily: { sans: ['Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
      // Type scale: [size, { lineHeight, letterSpacing, fontWeight }]
      fontSize: {
        caption: ['0.75rem', { lineHeight: '1.125rem', letterSpacing: '0.005em' }],
        small: ['0.8125rem', { lineHeight: '1.25rem' }],
        body: ['0.9375rem', { lineHeight: '1.5rem' }],
        h4: ['1.0625rem', { lineHeight: '1.5rem', letterSpacing: '-0.01em', fontWeight: '700' }],
        h3: ['1.25rem', { lineHeight: '1.75rem', letterSpacing: '-0.015em', fontWeight: '700' }],
        h2: ['1.625rem', { lineHeight: '2.125rem', letterSpacing: '-0.02em', fontWeight: '800' }],
        h1: ['2.125rem', { lineHeight: '2.5rem', letterSpacing: '-0.03em', fontWeight: '800' }],
        display: ['3rem', { lineHeight: '3.25rem', letterSpacing: '-0.035em', fontWeight: '800' }],
      },
      // 4px base grid; named steps for layout rhythm
      spacing: { 'page-x': '1.5rem', 'page-y': '2rem', 'sidebar': '16.5rem', 'sidebar-collapsed': '4.75rem', 'navbar': '4rem' },
      borderRadius: { sm: '6px', md: '8px', lg: '12px' },
      boxShadow: {
        xs: '0 1px 2px rgb(var(--shadow) / 0.05)',
        card: '0 1px 2px rgb(var(--shadow) / 0.04), 0 4px 16px -6px rgb(var(--shadow) / 0.06)',
        pop: '0 12px 40px -8px rgb(var(--shadow) / 0.22), 0 2px 6px rgb(var(--shadow) / 0.08)',
      },
      transitionTimingFunction: { out: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      keyframes: {
        pop: { from: { opacity: 0, transform: 'translateY(-4px) scale(0.98)' }, to: { opacity: 1, transform: 'none' } },
        fade: { from: { opacity: 0 }, to: { opacity: 1 } },
        rise: { from: { opacity: 0, transform: 'translateY(12px) scale(0.98)' }, to: { opacity: 1, transform: 'none' } },
      },
      animation: {
        pop: 'pop 140ms cubic-bezier(0.22,1,0.36,1)',
        fade: 'fade 160ms ease-out',
        rise: 'rise 220ms cubic-bezier(0.22,1,0.36,1)',
      },
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        nx: {
          // ── CSS-variable-driven (theme-aware) ─────────────────────────
          bg:          'var(--nx-bg)',
          bgAlt:       'var(--nx-bg2)',
          panel:       'var(--nx-panel-bg-solid)',
          panelAlt:    'var(--nx-card-bg-solid)',
          border:      'var(--nx-border)',
          borderHover: 'var(--nx-accent-30)',
          text:        'var(--nx-text)',
          heading:     'var(--nx-heading)',
          muted:       'var(--nx-muted)',
          dim:         'var(--nx-dim)',
          accent:      'var(--nx-accent)',
          accentGlow:  'var(--nx-accent-20)',
          inputBg:     'var(--nx-input-bg)',
          controlBg:   'var(--nx-control-bg)',
          // ── Status colours ─────────────────────────────────────────────
          // Theme-aware AND semantically correct in every theme: success is
          // always green, danger always red. Previously success was pinned to
          // the accent (so a success state rendered red in the red theme and
          // purple in the purple one) while warning/danger were hardcoded to
          // one dark-theme value that was unreadable on a light background.
          success:     'var(--nx-success)',
          warning:     'var(--nx-warning)',
          danger:      'var(--nx-danger)',
        },
      },
      fontFamily: {
        // Body / UI text — plain, functional, unmistakably not a web-font demo.
        sans:    ['Arial', 'Helvetica', 'system-ui', 'sans-serif'],
        // Headings & section titles — a serif gives the case-file / dossier
        // register this is actually for, instead of another SaaS sans-serif.
        display: ['"Times New Roman"', 'Times', 'Georgia', 'serif'],
        mono:    ['Arial', 'Helvetica', 'sans-serif'],
      },
      // Softening the whole radius scale in one place curves every existing
      // `rounded-*` in the app at once, instead of hand-editing ~30 files
      // (and missing some). `rounded-full` is a separate key and stays at
      // 9999px, so pills and dots are unaffected.
      borderRadius: {
        DEFAULT: '0.5rem',   // 8px
        sm:      '0.375rem', // 6px
        md:      '0.625rem', // 10px
        lg:      '0.875rem', // 14px
        xl:      '1.125rem', // 18px
        '2xl':   '1.375rem', // 22px
        '3xl':   '1.75rem',  // 28px
      },
      boxShadow: {
        'nx-panel': '0 1px 2px rgba(0,0,0,0.4)',
      },
      animation: {
        'pulse-accent': 'pulseAccent 2s ease-in-out infinite',
      },
      keyframes: {
        pulseAccent: {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0.4' },
        },
      },
    },
  },
  plugins: [],
};

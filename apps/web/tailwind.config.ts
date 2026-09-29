import type { Config } from 'tailwindcss';

/**
 * OAKsphere palette — LOCKED (spec §7.1).
 * Values live once, as `oklch()` components in app/globals.css, and are consumed
 * here so opacity modifiers work (`bg-primary/10`).
 * Do not introduce a new palette.
 */
const config: Config = {
  darkMode: ['class'],
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: '1rem', lg: '2rem' },
      screens: { '2xl': '1280px' },
    },
    extend: {
      colors: {
        background: 'oklch(var(--background) / <alpha-value>)',
        foreground: 'oklch(var(--foreground) / <alpha-value>)',
        card: 'oklch(var(--card) / <alpha-value>)',
        primary: {
          DEFAULT: 'oklch(var(--primary) / <alpha-value>)',
          deep: 'oklch(var(--primary-deep) / <alpha-value>)',
          foreground: 'oklch(var(--primary-foreground) / <alpha-value>)',
        },
        secondary: 'oklch(var(--secondary) / <alpha-value>)',
        muted: {
          DEFAULT: 'oklch(var(--muted) / <alpha-value>)',
          foreground: 'oklch(var(--muted-foreground) / <alpha-value>)',
        },
        accent: 'oklch(var(--accent) / <alpha-value>)',
        cta: {
          DEFAULT: 'oklch(var(--cta) / <alpha-value>)',
          hover: 'oklch(var(--cta-hover) / <alpha-value>)',
          foreground: 'oklch(var(--cta-foreground) / <alpha-value>)',
        },
        success: 'oklch(var(--success) / <alpha-value>)',
        border: 'oklch(var(--border) / <alpha-value>)',
        input: 'oklch(var(--input) / <alpha-value>)',
        ring: 'oklch(var(--ring) / <alpha-value>)',
        whatsapp: {
          DEFAULT: '#25D366',
          hover: '#1da851',
        },
      },
      borderRadius: {
        DEFAULT: 'var(--radius)',
        lg: 'var(--radius)',
        xl: 'calc(var(--radius) + 0.25rem)',
        '2xl': 'calc(var(--radius) + 0.5rem)',
      },
      fontFamily: {
        display: ['var(--font-display)', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-hero': 'var(--gradient-hero)',
        'gradient-cta': 'var(--gradient-cta)',
        'gradient-success': 'var(--gradient-success)',
      },
      boxShadow: {
        soft: 'var(--shadow-soft)',
        card: 'var(--shadow-card)',
        elegant: 'var(--shadow-elegant)',
        cta: 'var(--shadow-cta)',
        'card-hover': 'var(--shadow-card-hover)',
      },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        marquee: {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        'fade-up': 'fade-up .5s ease-out both',
        marquee: 'marquee 32s linear infinite',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};

export default config;

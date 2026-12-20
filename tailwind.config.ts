import type { Config } from 'tailwindcss';

// Skédio colour tokens (same palette as the original design), exposed as CSS variables
// so light + dark themes switch without duplicating classes. See app/globals.css.
const c = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: c('canvas'), card: c('card'), low: c('low'), mid: c('mid'), tint: c('tint'),
        ink: c('ink'), muted: c('muted'), line: c('line'), outline: c('outline'),
        primary: c('primary'), onprimary: c('onprimary'), primaryh: c('primaryh'),
        danger: c('danger'), dangerc: c('dangerc'), ondangerc: c('ondangerc'),
        success: c('success'), successc: c('successc'), onsuccessc: c('onsuccessc'),
        warn: c('warn'), warnc: c('warnc'), onwarnc: c('onwarnc'),
      },
      fontFamily: {
        display: ['"Wix Madefor Display"', 'system-ui', 'sans-serif'],
        body: ['"Instrument Sans"', 'system-ui', 'sans-serif'],
        mono: ['"Red Hat Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: { sm: '6px', DEFAULT: '8px', md: '12px', lg: '16px' },
      keyframes: {
        fadeUp: { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'none' } },
        pop: { from: { opacity: '0', transform: 'scale(.96)' }, to: { opacity: '1', transform: 'none' } },
        slideIn: { from: { opacity: '0', transform: 'translateX(16px)' }, to: { opacity: '1', transform: 'none' } },
        pulseRing: { '0%': { boxShadow: '0 0 0 0 rgb(var(--danger) / .5)' }, '100%': { boxShadow: '0 0 0 8px rgb(var(--danger) / 0)' } },
      },
      animation: {
        'fade-up': 'fadeUp .35s cubic-bezier(.2,0,0,1) both',
        pop: 'pop .18s cubic-bezier(.2,0,0,1) both',
        'slide-in': 'slideIn .25s cubic-bezier(.2,0,0,1) both',
        'pulse-ring': 'pulseRing 1.6s ease-out infinite',
      },
    },
  },
  plugins: [],
};
export default config;

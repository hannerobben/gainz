/**
 * Single source of truth for the Gainz "Glass" theme.
 *
 * - SCSS reads these values as CSS custom properties (written to :root by `applyThemeVars`).
 * - TypeScript (PrimeVue preset, Chart.js defaults, inline styles) imports them directly.
 *
 * Never hardcode a color in a component: add a token here instead.
 */

import {withAlpha} from '../utils/color.ts';

export const palette = {
    ink: '#0A0C22',
    inkRaised: '#171A45',
    navy: '#0A0D2E',
    gold: '#E9C95F',
    goldDeep: '#C17A30',
    text: '#F2F3FA',
    textMuted: 'rgba(242, 243, 250, 0.62)',
    textFaint: 'rgba(242, 243, 250, 0.38)',
    danger: '#EF6F5E',
    success: '#5FAF63'
} as const;

export const sportColors = {
    strength: '#5B8FDB',
    running: '#5FAF63',
    football: '#D9625B',
    steps: '#E9A54F'
} as const;

/** Secondary categorical colors (exercise categories, extra chart series). */
export const categoryColors = {
    push: sportColors.strength,
    pull: sportColors.running,
    legs: sportColors.steps,
    core: palette.gold,
    teal: '#4FB8C4',
    violet: '#A77BD6'
} as const;

export const glass = {
    bgSubtle: 'rgba(255, 255, 255, 0.055)',
    bg: 'rgba(255, 255, 255, 0.08)',
    bgStrong: 'rgba(22, 26, 64, 0.62)',
    bgHover: 'rgba(255, 255, 255, 0.12)',
    border: 'rgba(255, 255, 255, 0.14)',
    borderSubtle: 'rgba(255, 255, 255, 0.07)',
    borderStrong: 'rgba(255, 255, 255, 0.22)',
    highlight: 'inset 0 1px 0 rgba(255, 255, 255, 0.14)',
    shadow: '0 12px 32px rgba(0, 0, 0, 0.4)',
    blur: '22px'
} as const;

export const backgroundGradient = [
    `radial-gradient(circle at 12% 12%, rgba(91, 143, 219, 0.26), transparent 40%)`,
    `radial-gradient(circle at 95% 45%, rgba(91, 143, 219, 0.14), transparent 38%)`,
    `radial-gradient(circle at 18% 88%, rgba(91, 143, 219, 0.16), transparent 40%)`,
    `linear-gradient(165deg, ${palette.inkRaised}, ${palette.ink})`
].join(', ');

export const fontFamily = "'Inter', system-ui, -apple-system, Helvetica, Arial, sans-serif";

/** CSS custom properties written to :root. Names are referenced by SCSS (`var(--…)`). */
export const themeVars: Record<string, string> = {
    '--font': fontFamily,
    '--bg': palette.ink,
    '--bg-gradient': backgroundGradient,

    '--text': palette.text,
    '--text-muted': palette.textMuted,
    '--text-faint': palette.textFaint,

    '--accent': palette.gold,
    '--accent-deep': palette.goldDeep,
    '--accent-tint': withAlpha(palette.gold, 0.14),
    '--accent-border': withAlpha(palette.gold, 0.35),
    '--accent-glow': `0 0 14px ${withAlpha(palette.gold, 0.45)}`,
    '--on-accent': palette.navy,
    /** Text/icons on a solid sport-colored fill. */
    '--on-fill': '#FFFFFF',
    '--scrim': withAlpha(palette.ink, 0.6),
    '--scrim-light': withAlpha(palette.ink, 0.35),
    '--danger': palette.danger,
    '--success': palette.success,

    '--glass-bg-subtle': glass.bgSubtle,
    '--glass-bg': glass.bg,
    '--glass-bg-strong': glass.bgStrong,
    '--glass-bg-hover': glass.bgHover,
    '--glass-border': glass.border,
    '--glass-border-subtle': glass.borderSubtle,
    '--glass-border-strong': glass.borderStrong,
    '--glass-highlight': glass.highlight,
    '--glass-shadow': glass.shadow,
    '--glass-blur': glass.blur,

    '--sport-strength': sportColors.strength,
    '--sport-running': sportColors.running,
    '--sport-football': sportColors.football,
    '--sport-steps': sportColors.steps,

    '--radius-sm': '8px',
    '--radius-md': '14px',
    '--radius-lg': '20px',
    '--radius-pill': '999px',

    '--header-height': '56px',
    '--nav-height': '58px',
    '--nav-offset': '14px'
};

export function applyThemeVars(root: HTMLElement = document.documentElement): void {
    for (const [name, value] of Object.entries(themeVars)) {
        root.style.setProperty(name, value);
    }
}

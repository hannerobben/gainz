// `chart.js/auto` registers all controllers and plugins, so plugin defaults (tooltip, legend)
// exist before we set them. PrimeVue's <Chart> loads this same module.
import Chart from 'chart.js/auto';
import { fontFamily, glass, palette } from './tokens.ts';

/** Gridline color for all charts; exported for charts that style individual scales. */
export const CHART_GRID_COLOR = 'rgba(255, 255, 255, 0.08)';

/**
 * Global Chart.js defaults for the Glass theme, so individual charts only declare their data
 * and chart-specific options. PrimeVue's <Chart> uses this same Chart.js instance.
 */
export function applyChartDefaults(): void {
    Chart.defaults.color = palette.textMuted;
    Chart.defaults.borderColor = CHART_GRID_COLOR;
    Chart.defaults.font.family = fontFamily;
    Chart.defaults.font.size = 11;

    Chart.defaults.scale.grid.color = CHART_GRID_COLOR;
    Chart.defaults.scale.ticks.color = palette.textMuted;

    const tooltip = Chart.defaults.plugins.tooltip;
    tooltip.backgroundColor = glass.bgStrong;
    tooltip.borderColor = glass.border;
    tooltip.borderWidth = 1;
    tooltip.titleColor = palette.text;
    tooltip.bodyColor = palette.text;
    tooltip.cornerRadius = 10;
    tooltip.padding = 10;

    Chart.defaults.plugins.legend.labels.color = palette.textMuted;
}

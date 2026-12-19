/** `#RRGGBB` → `rgba(r, g, b, alpha)` */
export function withAlpha(hex: string, alpha: number): string {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** Hard-stop horizontal split between colors, e.g. for a multi-sport day. */
export function splitBackground(colors: string[]): string | undefined {
    if (colors.length === 0) return undefined;
    if (colors.length === 1) return colors[0];
    const step = 100 / colors.length;
    const stops = colors.map((c, i) => `${c} ${i * step}%, ${c} ${(i + 1) * step}%`).join(', ');
    return `linear-gradient(to right, ${stops})`;
}

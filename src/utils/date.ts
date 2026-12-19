import dayjs from 'dayjs';

/** "7 December 2026" — day dialog titles and workout history. Accepts a Date or "YYYY-MM-DD". */
export function formatLongDate(date: Date | string | null): string {
    return date ? dayjs(date).format('D MMMM YYYY') : '';
}

/** "Dec 7, 2026" — dashboard lists. */
export function formatShortDate(date: Date | string): string {
    return dayjs(date).format('MMM D, YYYY');
}

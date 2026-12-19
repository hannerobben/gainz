<script setup lang="ts">
export type DeltaTone = 'positive' | 'negative' | 'neutral';
export interface StatDelta {
    text: string;
    tone: DeltaTone;
}

/**
 * Label + value (+ unit, + optional delta).
 * `tile` draws a subtle glass box (grids of metrics); `plain` is for rows inside a hero card.
 */
withDefaults(
    defineProps<{
        label: string;
        value: string | number;
        unit?: string;
        delta?: StatDelta | null;
        variant?: 'tile' | 'plain';
        size?: 'md' | 'lg';
    }>(),
    {variant: 'tile', size: 'md', delta: null}
);
</script>

<template>
    <div class="stat" :class="[`stat--${variant}`, `stat--${size}`]">
        <span class="stat__label">
            {{ label }}
            <slot name="label-extra" />
        </span>
        <span class="stat__value">
            {{ value }}<span v-if="unit" class="stat__unit"> {{ unit }}</span>
        </span>
        <span v-if="delta" class="stat__delta" :class="`stat__delta--${delta.tone}`">
            {{ delta.text }}
        </span>
    </div>
</template>

<style scoped lang="scss">
.stat {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
}

.stat--tile {
    @include glass(subtle);
    padding: 6px 8px;
    border-radius: var(--radius-sm);
}

.stat__label {
    @include eyebrow;
    letter-spacing: 0.06em;
    display: inline-flex;
    align-items: center;
    gap: 4px;
}

.stat__value {
    font-size: 0.95rem;
    font-weight: 600;
    color: var(--text);
    font-variant-numeric: tabular-nums;
}

.stat--lg .stat__value {
    font-size: 1.25rem;
    font-weight: 700;
    letter-spacing: -0.01em;
}

.stat__unit {
    font-size: 0.8rem;
    font-weight: 400;
    color: var(--text-muted);
}

.stat__delta {
    font-size: 0.75rem;
    font-weight: 500;
}

.stat__delta--positive {
    color: var(--success);
}

.stat__delta--negative {
    color: var(--danger);
}

.stat__delta--neutral {
    color: var(--text-muted);
}
</style>

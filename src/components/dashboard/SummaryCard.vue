<script setup lang="ts">
import StatTile from './StatTile.vue';

export interface SummaryStat {
    label: string;
    value: string | number;
    unit?: string;
}

/** Hero card at the top of a dashboard: a row of headline stats, optional chart below (slot). */
/** `columns` lays the stats out in a grid with that many columns instead of a single row. */
defineProps<{stats: SummaryStat[]; columns?: number}>();
</script>

<template>
    <section class="summary">
        <div
            class="summary__stats"
            :class="{'summary__stats--grid': columns}"
            :style="columns ? {gridTemplateColumns: `repeat(${columns}, 1fr)`} : undefined"
        >
            <StatTile
                v-for="stat in stats"
                :key="stat.label"
                :label="stat.label"
                :value="stat.value"
                :unit="stat.unit"
                variant="plain"
                size="lg"
            />
        </div>
        <slot />
    </section>
</template>

<style scoped lang="scss">
.summary {
    @include glass(strong);
    border-radius: var(--radius-lg);
    padding: 16px;
    // Faint gold wash so the hero card stands apart from regular panels.
    background-image: linear-gradient(160deg, var(--accent-tint), transparent 55%);
}

.summary__stats {
    display: flex;
    justify-content: space-between;
    gap: 16px;

    &:not(:last-child) {
        margin-bottom: 12px;
    }
}

.summary__stats--grid {
    display: grid;
}
</style>

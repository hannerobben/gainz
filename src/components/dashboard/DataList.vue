<script setup lang="ts" generic="T">
/**
 * Glass table: eyebrow header row + one grid row per item. Cells come from the `row` slot.
 * `columns` sets the CSS grid template, e.g. "2fr 1fr".
 */
defineProps<{
    headers: string[];
    columns: string;
    rows: T[];
    rowKey: (row: T) => string;
    clickable?: boolean;
}>();

defineEmits<{'row-click': [row: T]}>();

defineSlots<{row(props: {row: T}): unknown}>();
</script>

<template>
    <div class="data-list">
        <div class="data-list__line data-list__header" :style="{gridTemplateColumns: columns}">
            <span v-for="header in headers" :key="header">{{ header }}</span>
        </div>
        <div
            v-for="row in rows"
            :key="rowKey(row)"
            class="data-list__line data-list__row"
            :class="{'data-list__row--clickable': clickable}"
            :style="{gridTemplateColumns: columns}"
            @click="$emit('row-click', row)"
        >
            <slot name="row" :row="row" />
        </div>
    </div>
</template>

<style scoped lang="scss">
.data-list {
    @include glass;
    border-radius: var(--radius-md);
    overflow: hidden;
}

.data-list__line {
    display: grid;
    gap: 0.5rem;
    padding: 8px 12px;
    font-size: 0.75rem;
    font-variant-numeric: tabular-nums;
}

.data-list__header {
    @include eyebrow;
    letter-spacing: 0.06em;
    border-bottom: 1px solid var(--glass-border-subtle);
}

.data-list__row + .data-list__row {
    border-top: 1px solid var(--glass-border-subtle);
}

.data-list__row--clickable {
    cursor: pointer;

    &:hover {
        background: var(--glass-bg-hover);
    }
}
</style>

<script setup lang="ts">
import {ChevronLeft, ChevronRight} from 'lucide-vue-next';

/** ‹ 2026 › — steps one year back/forward; can't go past `max` (defaults to the current year). */
const year = defineModel<number>({required: true});
const props = withDefaults(defineProps<{max?: number}>(), {max: () => new Date().getFullYear()});
</script>

<template>
    <div class="year-selector">
        <button class="year-btn" aria-label="Previous year" @click="year--">
            <ChevronLeft :size="18" />
        </button>
        <span class="year-label">{{ year }}</span>
        <button class="year-btn" aria-label="Next year" :disabled="year >= props.max" @click="year++">
            <ChevronRight :size="18" />
        </button>
    </div>
</template>

<style scoped lang="scss">
.year-selector {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16px;
}

.year-btn {
    @include reset-button;
    padding: 4px;
    display: flex;
    border-radius: 50%;
    color: var(--accent);
    transition: background 0.15s;

    &:hover:not(:disabled) {
        background: var(--glass-bg-hover);
    }

    &:disabled {
        color: var(--text-faint);
        cursor: default;
    }
}

.year-label {
    font-size: 1rem;
    font-weight: 700;
    min-width: 48px;
    text-align: center;
}
</style>

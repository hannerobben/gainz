<script setup lang="ts">
import ExerciseCategoryBadge from './ExerciseCategoryBadge.vue';
import type {ExerciseCategory} from '../model/exercise.contract.ts';

/** Exercise name + category badge, with a hairline between consecutive rows. Slot: details below. */
defineProps<{name: string; category: ExerciseCategory}>();
</script>

<template>
    <div class="exercise-row">
        <div class="exercise-row__header">
            <span class="exercise-row__name">{{ name }}</span>
            <ExerciseCategoryBadge :category="category" />
        </div>
        <slot />
    </div>
</template>

<style scoped>
.exercise-row {
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.exercise-row + .exercise-row {
    border-top: 1px solid var(--glass-border-subtle);
    padding-top: 6px;
}

.exercise-row__header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 8px;
}

.exercise-row__name {
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--text);
}
</style>

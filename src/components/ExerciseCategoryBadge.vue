<script setup lang="ts">
import type {ExerciseCategory} from '../model/exercise.contract.ts';
import {CATEGORY_COLOR, CATEGORY_LABEL} from '../theme/exercise-categories.ts';

defineProps<{category: ExerciseCategory}>();
</script>

<template>
    <span class="exercise-category">
        {{ CATEGORY_LABEL[category] }}
        <span class="category-dot" :style="{background: CATEGORY_COLOR[category]}" />
    </span>
</template>

<style scoped>
.exercise-category {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 0.72rem;
    color: var(--text-muted);
    white-space: nowrap;
}

.category-dot {
    display: inline-block;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
}
</style>

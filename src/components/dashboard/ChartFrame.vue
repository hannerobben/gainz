<script setup lang="ts">
/** Fixed-height, position:relative box that a responsive Chart.js canvas needs. */
withDefaults(defineProps<{height?: number}>(), {height: 160});
</script>

<template>
    <div class="chart-frame" :style="{height: `${height}px`}">
        <slot />
    </div>
</template>

<style scoped>
.chart-frame {
    position: relative;
}

/* PrimeVue's Chart wrapper has no height; without this Chart.js falls back to its default
   canvas size and overflows frames shorter than ~150px. */
.chart-frame :deep(.p-chart) {
    height: 100%;
}
</style>

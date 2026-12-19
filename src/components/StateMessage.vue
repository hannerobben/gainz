<script setup lang="ts">
import LoadingSpinner from './LoadingSpinner.vue';

/** Centered loading spinner or empty-state message. */
defineProps<{loading?: boolean; message?: string}>();
</script>

<template>
    <div class="state">
        <LoadingSpinner v-if="loading" />
        <p v-else class="state__message">
            <slot>{{ message }}</slot>
        </p>
    </div>
</template>

<style scoped>
.state {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 3rem 0;
}

.state__message {
    margin: 0;
    color: var(--text-muted);
    text-align: center;
}
</style>

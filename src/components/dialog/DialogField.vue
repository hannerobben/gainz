<script setup lang="ts">
defineProps<{label: string}>();
</script>

<template>
    <div class="dialog-field">
        <label class="dialog-field__label">{{ label }}</label>
        <slot />
    </div>
</template>

<style scoped lang="scss">
.dialog-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.dialog-field__label {
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--text-muted);
}
</style>

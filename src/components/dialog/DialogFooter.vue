<script setup lang="ts">
// Dialog footer layout: optional `start` slot first (e.g. a delete button), then the default
// slot's actions. All buttons share the full width equally.
</script>

<template>
    <div class="dialog-footer">
        <slot name="start" />
        <div class="dialog-footer__actions">
            <slot />
        </div>
    </div>
</template>

<style scoped lang="scss">
.dialog-footer {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
}

// Let the action buttons be direct flex items so they size equally with the start button.
.dialog-footer__actions {
    display: contents;
}
</style>

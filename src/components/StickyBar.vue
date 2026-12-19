<script setup lang="ts">
/** Frosted bar that sticks to the top of the page scroll area; content scrolls blurred underneath. */
</script>

<template>
    <div class="sticky-bar">
        <slot />
    </div>
</template>

<style scoped lang="scss">
.sticky-bar {
    position: sticky;
    top: 0;
    z-index: 1;
    display: flex;
    flex-direction: column;
    gap: 8px;
    // Bleed to the page edges so nothing peeks out beside the bar.
    margin: 0 -16px;
    padding: 16px 16px 8px;
    background: var(--scrim-light);
    backdrop-filter: blur(var(--glass-blur)) saturate(160%);
    -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(160%);
    mask-image: linear-gradient(to bottom, black calc(100% - 6px), transparent);
}
</style>

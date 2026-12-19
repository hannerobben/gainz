<script setup lang="ts">
/**
 * Glass card used for every dashboard block. Optional eyebrow `title` + right-aligned `actions`
 * slot; `flush` removes the padding for lists that draw their own row separators.
 */
defineProps<{title?: string; flush?: boolean}>();
</script>

<template>
    <section class="panel" :class="{'panel--flush': flush}">
        <header v-if="title || $slots.actions" class="panel__header">
            <span v-if="title" class="panel__title">{{ title }}</span>
            <slot name="actions" />
        </header>
        <slot />
    </section>
</template>

<style scoped lang="scss">
.panel {
    @include glass;
    border-radius: var(--radius-md);
    padding: 12px 14px 14px;
    overflow: hidden;
}

.panel--flush {
    padding: 0;

    .panel__header {
        padding: 12px 14px 0;
    }
}

.panel__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 10px;
}

.panel__title {
    @include eyebrow;
}
</style>

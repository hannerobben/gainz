<script setup lang="ts">
import {Plus} from 'lucide-vue-next';

/** Floating gold "+" action button, sitting just above the floating nav. */
defineProps<{label: string}>();
defineEmits<{click: []}>();
</script>

<template>
    <button type="button" class="fab" :aria-label="label" @click="$emit('click')">
        <Plus :size="24" />
    </button>
</template>

<style scoped lang="scss">
.fab {
    @include reset-button;
    @include gloss;
    position: fixed;
    right: var(--nav-offset);
    bottom: calc(var(--nav-height) + 2 * var(--nav-offset) + env(safe-area-inset-bottom));
    z-index: 10;
    width: 52px;
    height: 52px;
    border-radius: 50%;
    background-color: var(--accent);
    color: var(--on-accent);
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: var(--glass-highlight), var(--accent-glow);
    transition: transform 0.1s;

    &:active {
        transform: scale(0.94);
    }
}
</style>

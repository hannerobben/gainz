<script setup lang="ts">
import type {Sport} from '../theme/sports.ts';

/** Round, glossy sport-colored icon button. Inactive buttons fade out. */
withDefaults(
    defineProps<{
        sport: Sport;
        active?: boolean;
        size?: 'md' | 'lg';
        disabled?: boolean;
    }>(),
    {active: true, size: 'md', disabled: false}
);

defineEmits<{click: []}>();
</script>

<template>
    <button
        type="button"
        class="sport-button"
        :class="[`sport-button--${size}`, {'sport-button--inactive': !active}]"
        :style="{backgroundColor: sport.color}"
        :aria-label="sport.label"
        :aria-pressed="active"
        :disabled="disabled"
        @click="$emit('click')"
    >
        <component :is="sport.icon" :size="size === 'lg' ? 28 : 20" />
    </button>
</template>

<style scoped lang="scss">
.sport-button {
    @include reset-button;
    @include gloss;
    display: flex;
    align-items: center;
    justify-content: center;
    flex: none;
    border-radius: 50%;
    color: var(--on-fill);
    transition:
        opacity 0.15s,
        transform 0.1s;

    &:active:not(:disabled) {
        transform: scale(0.94);
    }

    &:disabled {
        cursor: default;
    }
}

.sport-button--md {
    width: 40px;
    height: 40px;
}

.sport-button--lg {
    width: 72px;
    height: 72px;
}

.sport-button--inactive {
    opacity: 0.4;
}
</style>

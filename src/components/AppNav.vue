<script setup lang="ts">
import {computed} from 'vue';
import {useRoute} from 'vue-router';
import {ChartNoAxesCombined, DumbbellIcon, Grid2X2CheckIcon, Scale, UndoDot} from 'lucide-vue-next';

const items = [
    {label: 'Tracking', name: 'Tracking', icon: Grid2X2CheckIcon},
    {label: 'Progress', name: 'Dashboard', icon: ChartNoAxesCombined},
    {label: 'Exercises', name: 'Exercises', icon: DumbbellIcon},
    {label: 'History', name: 'History', icon: UndoDot},
    {label: 'Weight', name: 'Weight', icon: Scale}
];

const route = useRoute();
const activeName = computed(() => String(route.name));
</script>

<template>
    <nav class="app-nav">
        <RouterLink
            v-for="item in items"
            :key="item.name"
            :to="{name: item.name}"
            class="nav-item"
            :class="{'nav-item--active': activeName === item.name}"
            :aria-label="item.label"
        >
            <component :is="item.icon" :size="22" :stroke-width="1.75" />
            <span class="nav-label">{{ item.label }}</span>
        </RouterLink>
    </nav>
</template>

<style scoped lang="scss">
.app-nav {
    @include glass(strong);
    position: absolute;
    left: var(--nav-offset);
    right: var(--nav-offset);
    bottom: calc(var(--nav-offset) + env(safe-area-inset-bottom));
    z-index: 30;
    height: var(--nav-height);
    border-radius: var(--radius-pill);
    padding: 0 7px;
    display: flex;
    align-items: center;
    justify-content: space-around;
    box-sizing: border-box;
}

.nav-item {
    height: 42px;
    min-width: 42px;
    border-radius: var(--radius-pill);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    color: var(--text-muted);
    text-decoration: none;
    font-size: 12px;
    font-weight: 700;
    transition:
        background 0.15s,
        color 0.15s;
}

.nav-label {
    display: none;
}

.nav-item--active {
    padding: 0 13px;
    color: var(--accent);
    background: var(--glass-bg-hover);
    box-shadow: var(--glass-highlight);

    .nav-label {
        display: inline;
    }
}
</style>

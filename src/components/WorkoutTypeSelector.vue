<script setup lang="ts">
import {computed} from 'vue';
import SportButton from './SportButton.vue';
import {SPORTS, type SportType} from '../theme/sports.ts';

const props = defineProps<{
    modelValue: Set<string>;
    singleSelect?: boolean;
    showFootball?: boolean;
}>();

const emit = defineEmits<{
    'update:modelValue': [value: Set<string>];
}>();

const filters = computed(() => (props.showFootball ? SPORTS : SPORTS.filter(s => s.type !== 'football')));

function toggleFilter(type: SportType) {
    if (props.singleSelect) {
        emit('update:modelValue', new Set([type]));
        return;
    }
    const next = new Set(props.modelValue);
    if (type === 'steps') {
        emit('update:modelValue', new Set(['steps']));
        return;
    }
    if (next.has('steps')) {
        emit('update:modelValue', new Set([type]));
        return;
    }
    if (next.has(type)) {
        next.delete(type);
        if (next.size === 0) next.add(type);
    } else {
        next.add(type);
    }
    emit('update:modelValue', next);
}
</script>

<template>
    <div class="filter-row">
        <SportButton
            v-for="sport in filters"
            :key="sport.type"
            :sport="sport"
            :active="modelValue.has(sport.type)"
            @click="toggleFilter(sport.type)"
        />
    </div>
</template>

<style scoped>
.filter-row {
    display: flex;
    justify-content: center;
    gap: 16px;
    padding-bottom: 4px;
}
</style>

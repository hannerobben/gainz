<script setup lang="ts">
import {computed} from 'vue';
import type {ExerciseProgression} from '../supabase/workout.api.ts';
import StatTile, {type StatDelta} from './dashboard/StatTile.vue';

const props = defineProps<{progression: ExerciseProgression}>();

function signedDelta(diff: number, format: (abs: number) => string): StatDelta {
    if (diff > 0) return {text: `↑ +${format(diff)}`, tone: 'positive'};
    if (diff < 0) return {text: `↓ ${format(Math.abs(diff))}`, tone: 'negative'};
    return {text: '—', tone: 'neutral'};
}

const kgDelta = (current: number, past: number) =>
    signedDelta(Math.round((current - past) * 10) / 10, d => `${d} kg`);

const repDelta = (current: number, past: number) => signedDelta(current - past, d => `${d} reps`);

function pctDelta(current: number, past: number): StatDelta {
    if (past === 0) return {text: '—', tone: 'neutral'};
    const pct = Math.round(((current - past) / past) * 100);
    // Negative percentages keep their own minus sign, as before.
    if (pct < 0) return {text: `↓ ${pct}%`, tone: 'negative'};
    return signedDelta(pct, d => `${d}%`);
}

interface Stat {
    label: string;
    value: string;
    delta: StatDelta | null;
}

const stats = computed<Stat[]>(() => {
    const {currentStats: c, eightWeeksAgoStats: p, isBodyweight} = props.progression;
    if (isBodyweight) {
        return [
            {
                label: 'Max Reps',
                value: `${c.bestSetReps} reps`,
                delta: p ? repDelta(c.bestSetReps, p.bestSetReps) : null
            },
            {
                label: 'Total Reps',
                value: `${c.totalVolume.toLocaleString()} reps`,
                delta: p ? pctDelta(c.totalVolume, p.totalVolume) : null
            }
        ];
    }
    return [
        {
            label: 'Best Set',
            value: `${c.bestSetLoad} kg × ${c.bestSetReps}`,
            delta: p ? kgDelta(c.bestSetLoad, p.bestSetLoad) : null
        },
        {label: 'Estimated 1RM', value: `${c.e1rm} kg`, delta: p ? kgDelta(c.e1rm, p.e1rm) : null},
        {
            label: 'Total Volume',
            value: `${c.totalVolume.toLocaleString()} kg`,
            delta: p ? pctDelta(c.totalVolume, p.totalVolume) : null
        }
    ];
});
</script>

<template>
    <div class="card-stats">
        <div class="card-stats__heading-row">
            <span class="eyebrow">Current Performance</span>
            <span v-if="progression.eightWeeksAgoStats" class="card-stats__since">vs 8 weeks ago</span>
        </div>

        <div class="card-stats__cols" :style="{gridTemplateColumns: `repeat(${stats.length}, 1fr)`}">
            <StatTile
                v-for="stat in stats"
                :key="stat.label"
                :label="stat.label"
                :value="stat.value"
                :delta="stat.delta"
            />
        </div>
    </div>
</template>

<style scoped>
.card-stats {
    padding-bottom: 1rem;
}

.card-stats__heading-row {
    display: flex;
    align-items: baseline;
    gap: 8px;
    margin-bottom: 0.5rem;
}

.card-stats__since {
    font-size: 0.65rem;
    color: var(--text-faint);
}

.card-stats__cols {
    display: grid;
    gap: 4px;
}
</style>

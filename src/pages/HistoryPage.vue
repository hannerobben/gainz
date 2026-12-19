<script setup lang="ts">
import {computed, onMounted, ref, watch} from 'vue';
import {useUsersStore} from '../stores/users.store.ts';
import {WorkoutsApi} from '../supabase/workouts.api.ts';
import type {Workout} from '../model/workout.contract.ts';
import {Calendar} from 'lucide-vue-next';
import ExerciseRow from '../components/ExerciseRow.vue';
import StateMessage from '../components/StateMessage.vue';
import {formatLongDate} from '../utils/date.ts';

const usersStore = useUsersStore();
const workouts = ref<Workout[]>([]);
const loading = ref(true);
const searchQuery = ref('');

async function loadWorkouts() {
    if (!usersStore.activeUser) return;
    loading.value = true;
    workouts.value = await WorkoutsApi.getAll(usersStore.activeUser.id);
    loading.value = false;
}

onMounted(loadWorkouts);
watch(() => usersStore.activeUser?.id, loadWorkouts);

const filteredWorkouts = computed(() => {
    const query = searchQuery.value.toLowerCase().trim();
    if (!query) return workouts.value;
    return workouts.value
        .map(w => ({
            ...w,
            entries: w.entries.filter(e => e.exercise.name.toLowerCase().includes(query))
        }))
        .filter(w => w.entries.length > 0);
});

function formatSet(load: number | null, reps: number | null): string {
    if (load && reps !== null) return `${load} kg × ${reps}`;
    if (reps !== null) return `× ${reps}`;
    if (load) return `${load} kg`;
    return '—';
}

function formatSets(sets: {load: number | null; reps: number | null}[]): {text: string; count: number}[] {
    const groups: {text: string; count: number}[] = [];
    for (const set of sets) {
        const text = formatSet(set.load, set.reps);
        const last = groups[groups.length - 1];
        if (last && last.text === text) {
            last.count++;
        } else {
            groups.push({text, count: 1});
        }
    }
    return groups;
}
</script>

<template>
    <div class="history-page">
        <IconField class="search-field">
            <InputIcon class="pi pi-search" />
            <InputText v-model="searchQuery" placeholder="Search by exercise..." fluid />
        </IconField>

        <StateMessage
            v-if="loading || filteredWorkouts.length === 0"
            :loading="loading"
            :message="searchQuery ? 'No results' : 'No strength workouts yet'"
        />
        <div v-else class="workout-list">
            <Card v-for="workout in filteredWorkouts" :key="workout.id" class="workout-card">
                <template #content>
                    <div class="workout-body">
                        <div class="workout-date">
                            <Calendar :size="18" />
                            <span>{{ formatLongDate(workout.date) }}</span>
                        </div>
                        <ExerciseRow
                            v-for="entry in workout.entries"
                            :key="entry.exercise.id"
                            :name="entry.exercise.name"
                            :category="entry.exercise.category"
                        >
                            <div class="sets-row">
                                <div v-for="(group, i) in formatSets(entry.sets)" :key="i" class="set-group">
                                    <span class="set-chip">{{ group.text }}</span>
                                    <span v-if="group.count > 1" class="set-multiplier">×{{ group.count }}</span>
                                </div>
                            </div>
                        </ExerciseRow>
                    </div>
                </template>
            </Card>
        </div>
    </div>
</template>

<style scoped>
.history-page {
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-height: 100%;
    box-sizing: border-box;
}

.search-field {
    width: 100%;
}

.workout-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.workout-body {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.workout-date {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.95rem;
    font-weight: 700;
    color: var(--accent);
}

.sets-row {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
}

.set-group {
    display: flex;
    align-items: center;
    gap: 3px;
}

.set-multiplier {
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--text-faint);
    padding: 0 2px;
}

.set-chip {
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--on-accent);
    background: var(--accent);
    border-radius: var(--radius-pill);
    padding: 2px 8px;
    white-space: nowrap;
}
</style>

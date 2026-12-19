<script setup lang="ts">
import {computed, ref} from 'vue';
import {useToast} from 'primevue/usetoast';
import {useUsersStore} from '../stores/users.store.ts';
import {FutureWorkoutsApi} from '../supabase/future-workouts.api.ts';
import type {FutureWorkout} from '../model/future-workout.contract.ts';
import SportButton from './SportButton.vue';
import {formatLongDate} from '../utils/date.ts';
import {PLANNABLE_SPORTS} from '../theme/sports.ts';

const props = defineProps<{date: Date | null; existing: FutureWorkout[]}>();
const emit = defineEmits<{close: []}>();

const usersStore = useUsersStore();
const toast = useToast();
const busyType = ref<string | null>(null);

const visible = computed(() => props.date !== null);

const title = computed(() => formatLongDate(props.date));

function existingId(type: string): string | undefined {
    return props.existing.find(e => e.type === type)?.id;
}

async function toggle(type: string) {
    if (!props.date) return;
    if (!usersStore.activeUser) {
        toast.add({severity: 'error', summary: 'No active user', detail: 'Select a user first.', life: 3000});
        return;
    }
    busyType.value = type;
    try {
        const id = existingId(type);
        if (id) {
            await FutureWorkoutsApi.delete(id);
        } else {
            await FutureWorkoutsApi.create(props.date, usersStore.activeUser.id, type);
        }
        emit('close');
    } catch (e) {
        toast.add({severity: 'error', summary: 'Failed', detail: String(e), life: 4000});
    } finally {
        busyType.value = null;
    }
}
</script>

<template>
    <Dialog
        :visible="visible"
        :header="title"
        :modal="true"
        :closable="true"
        @update:visible="emit('close')"
    >
        <p class="section-label">Schedule a workout</p>
        <div class="activity-row">
            <SportButton
                v-for="sport in PLANNABLE_SPORTS"
                :key="sport.type"
                :sport="sport"
                :active="!!existingId(sport.futureType!)"
                :disabled="busyType === sport.futureType"
                size="lg"
                @click="toggle(sport.futureType!)"
            />
        </div>

        <template #footer>
            <Button label="Close" @click="emit('close')" />
        </template>
    </Dialog>
</template>

<style scoped>
.section-label {
    margin: 0;
    text-align: center;
    color: var(--text-muted);
}

.activity-row {
    display: flex;
    justify-content: center;
    gap: 24px;
    padding: 16px 0 0;
}
</style>

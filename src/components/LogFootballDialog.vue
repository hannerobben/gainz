<script setup lang="ts">
import {computed} from 'vue';
import EntryDialog from './dialog/EntryDialog.vue';
import {useEntryActions} from '../composables/useEntryActions.ts';
import {OtherWorkoutsApi} from '../supabase/other-workouts.api.ts';
import type {OtherWorkout} from '../model/other-workout.contract.ts';
import {formatLongDate} from '../utils/date.ts';

const props = defineProps<{date: Date | null; existingFootball: OtherWorkout | null}>();
const emit = defineEmits<{close: []; saved: []}>();

const visible = computed(() => props.date !== null);
const {saving, deleting, runSave, runDelete} = useEntryActions(() => emit('saved'));

function save() {
    const date = props.date;
    if (date) runSave(userId => OtherWorkoutsApi.create(date, userId, 'FOOTBALL'), 'Football saved');
}

function deleteFootball() {
    const existing = props.existingFootball;
    if (existing) runDelete(() => OtherWorkoutsApi.delete(existing.id), 'Football deleted');
}
</script>

<template>
    <EntryDialog
        :visible="visible"
        :header="formatLongDate(date)"
        :editing="!!existingFootball"
        :show-save="!existingFootball"
        save-label="Save"
        :saving="saving"
        :deleting="deleting"
        delete-header="Delete football entry?"
        @cancel="emit('close')"
        @save="save"
        @delete="deleteFootball"
    >
        <p class="message">
            {{ existingFootball ? 'Football is logged for this day.' : 'Log football for this day?' }}
        </p>
    </EntryDialog>
</template>

<style scoped>
.message {
    margin: 0;
    color: var(--text-muted);
    font-size: 0.9rem;
}
</style>

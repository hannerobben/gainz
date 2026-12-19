<script setup lang="ts">
import {computed, ref, watch} from 'vue';
import EntryDialog from './dialog/EntryDialog.vue';
import DialogField from './dialog/DialogField.vue';
import {useEntryActions} from '../composables/useEntryActions.ts';
import {RunsApi} from '../supabase/runs.api.ts';
import type {Run} from '../model/run.contract.ts';
import {formatLongDate} from '../utils/date.ts';

const props = defineProps<{date: Date | null; existingRun: Run | null}>();
const emit = defineEmits<{close: []; saved: []}>();

const visible = computed(() => props.date !== null);
const {saving, deleting, runSave, runDelete} = useEntryActions(() => emit('saved'));

const duration = ref<number | null>(null);
const seconds = ref<number | null>(null);
const distance = ref<number | null>(null);

const canSave = computed(
    () => duration.value !== null && seconds.value !== null && distance.value !== null
);

watch(visible, isVisible => {
    if (isVisible) {
        duration.value = props.existingRun?.duration ?? null;
        seconds.value = props.existingRun?.seconds ?? null;
        distance.value = props.existingRun?.distance ?? null;
    }
});

function save() {
    const date = props.date;
    const [min, sec, km] = [duration.value, seconds.value, distance.value];
    if (!date || min === null || sec === null || km === null) return;
    const existing = props.existingRun;
    if (existing) {
        runSave(() => RunsApi.update(existing.id, min, sec, km), 'Run updated');
    } else {
        runSave(userId => RunsApi.create(date, userId, min, sec, km), 'Run saved');
    }
}

function deleteRun() {
    const existing = props.existingRun;
    if (existing) runDelete(() => RunsApi.delete(existing.id), 'Run deleted');
}
</script>

<template>
    <EntryDialog
        :visible="visible"
        :header="formatLongDate(date)"
        :editing="!!existingRun"
        :saving="saving"
        :deleting="deleting"
        :can-save="canSave"
        delete-header="Delete run?"
        @cancel="emit('close')"
        @save="save"
        @delete="deleteRun"
    >
        <DialogField label="Duration">
            <div class="duration-row">
                <InputNumber
                    v-model="duration"
                    :min="0"
                    :max-fraction-digits="0"
                    placeholder="min"
                    fluid
                    autofocus
                />
                <span class="duration-sep">:</span>
                <InputNumber
                    v-model="seconds"
                    :min="0"
                    :max="59"
                    :max-fraction-digits="0"
                    placeholder="sec"
                    fluid
                />
            </div>
        </DialogField>
        <DialogField label="Distance (km)">
            <InputNumber
                v-model="distance"
                :min="0"
                :max-fraction-digits="2"
                placeholder="e.g. 5.0"
                fluid
            />
        </DialogField>
    </EntryDialog>
</template>

<style scoped>
.duration-row {
    display: flex;
    align-items: center;
    gap: 6px;

    :deep(.p-inputnumber) {
        flex: 1;
        min-width: 0;
    }
}

.duration-sep {
    font-size: 1.1rem;
    font-weight: 700;
    color: var(--text-muted);
    line-height: 1;
}
</style>

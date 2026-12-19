<script setup lang="ts">
import {ref, watch} from 'vue';
import EntryDialog from './dialog/EntryDialog.vue';
import DialogField from './dialog/DialogField.vue';
import {useEntryActions} from '../composables/useEntryActions.ts';
import {WeightsApi} from '../supabase/weights.api.ts';
import type {Weight} from '../model/weight.contract.ts';

const props = defineProps<{visible: boolean; existingWeight: Weight | null}>();
const emit = defineEmits<{close: []; saved: []}>();

const {saving, deleting, runSave, runDelete} = useEntryActions(() => emit('saved'));

const date = ref<Date>(new Date());
const weight = ref<number | null>(null);

watch(
    () => props.visible,
    isVisible => {
        if (!isVisible) return;
        if (props.existingWeight) {
            const [y, m, d] = props.existingWeight.date.split('-').map(Number);
            date.value = new Date(y, m - 1, d);
            weight.value = props.existingWeight.weight;
        } else {
            date.value = new Date();
            weight.value = null;
        }
    }
);

function save() {
    const kg = weight.value;
    if (kg === null) return;
    const existing = props.existingWeight;
    if (existing) {
        runSave(() => WeightsApi.update(existing.id, kg), 'Weight updated');
    } else {
        const day = date.value;
        runSave(userId => WeightsApi.create(day, userId, kg), 'Weight saved');
    }
}

function deleteWeight() {
    const existing = props.existingWeight;
    if (existing) runDelete(() => WeightsApi.delete(existing.id), 'Entry deleted');
}
</script>

<template>
    <EntryDialog
        :visible="visible"
        :header="existingWeight ? 'Edit weight' : 'Log weight'"
        :editing="!!existingWeight"
        :saving="saving"
        :deleting="deleting"
        :can-save="weight !== null"
        @cancel="emit('close')"
        @save="save"
        @delete="deleteWeight"
    >
        <DialogField label="Date">
            <DatePicker
                v-model="date"
                :disabled="!!existingWeight"
                date-format="dd/mm/yy"
                :max-date="new Date()"
                fluid
            />
        </DialogField>
        <DialogField label="Weight (kg)">
            <InputNumber
                v-model="weight"
                :min="0"
                :max-fraction-digits="1"
                placeholder="e.g. 75.5"
                fluid
                autofocus
            />
        </DialogField>
    </EntryDialog>
</template>

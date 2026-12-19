<script setup lang="ts">
import {computed, ref, watch} from 'vue';
import EntryDialog from './dialog/EntryDialog.vue';
import DialogField from './dialog/DialogField.vue';
import {useEntryActions} from '../composables/useEntryActions.ts';
import {WalksApi} from '../supabase/walks.api.ts';
import type {Walk} from '../model/walk.contract.ts';
import {formatLongDate} from '../utils/date.ts';

const props = defineProps<{date: Date | null; existingWalk: Walk | null}>();
const emit = defineEmits<{close: []; saved: []}>();

const visible = computed(() => props.date !== null);
const {saving, deleting, runSave, runDelete} = useEntryActions(() => emit('saved'));

const stepCount = ref<number | null>(null);

watch(visible, isVisible => {
    if (isVisible) stepCount.value = props.existingWalk?.stepCount ?? null;
});

function save() {
    const date = props.date;
    const steps = stepCount.value;
    if (!date || steps === null) return;
    const existing = props.existingWalk;
    if (existing) {
        runSave(() => WalksApi.update(existing.id, steps), 'Walk updated');
    } else {
        runSave(userId => WalksApi.create(date, userId, steps), 'Walk saved');
    }
}

function deleteWalk() {
    const existing = props.existingWalk;
    if (existing) runDelete(() => WalksApi.delete(existing.id), 'Walk deleted');
}
</script>

<template>
    <EntryDialog
        :visible="visible"
        :header="formatLongDate(date)"
        :editing="!!existingWalk"
        :saving="saving"
        :deleting="deleting"
        :can-save="stepCount !== null"
        delete-header="Delete walk?"
        @cancel="emit('close')"
        @save="save"
        @delete="deleteWalk"
    >
        <DialogField label="Steps">
            <InputNumber
                v-model="stepCount"
                :min="0"
                :max-fraction-digits="0"
                placeholder="Enter step count"
                fluid
                autofocus
            />
        </DialogField>
    </EntryDialog>
</template>

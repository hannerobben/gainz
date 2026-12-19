<script setup lang="ts">
import {ref, watch} from 'vue';
import DialogFooter from './DialogFooter.vue';
import ConfirmDeleteDialog from './ConfirmDeleteDialog.vue';

/**
 * Shell for "log / edit one entry" dialogs: content slot + Delete (when editing) / Cancel / Save
 * footer + a delete confirmation. The parent owns the data and the API calls.
 */
const props = withDefaults(
    defineProps<{
        visible: boolean;
        header: string;
        /** An existing entry is being edited: shows Delete and labels Save as "Update". */
        editing: boolean;
        saving?: boolean;
        deleting?: boolean;
        canSave?: boolean;
        showSave?: boolean;
        saveLabel?: string;
        deleteHeader?: string;
    }>(),
    {saving: false, deleting: false, canSave: true, showSave: true, deleteHeader: 'Delete entry?'}
);

const emit = defineEmits<{cancel: []; save: []; delete: []}>();

const confirmOpen = ref(false);

// Close the confirmation once the parent finished deleting, or when the dialog closes.
watch(
    () => props.deleting,
    (isDeleting, wasDeleting) => {
        if (wasDeleting && !isDeleting) confirmOpen.value = false;
    }
);
watch(
    () => props.visible,
    isVisible => {
        if (!isVisible) confirmOpen.value = false;
    }
);
</script>

<template>
    <Dialog
        :visible="visible"
        :header="header"
        :modal="true"
        :closable="true"
        @update:visible="emit('cancel')"
    >
        <div class="entry-form">
            <slot />
        </div>

        <template #footer>
            <DialogFooter>
                <template #start>
                    <Button
                        v-if="editing"
                        label="Delete"
                        severity="danger"
                        text
                        @click="confirmOpen = true"
                    />
                </template>
                <Button label="Cancel" severity="secondary" text @click="emit('cancel')" />
                <Button
                    v-if="showSave"
                    :label="saveLabel ?? (editing ? 'Update' : 'Save')"
                    :loading="saving"
                    :disabled="!canSave"
                    @click="emit('save')"
                />
            </DialogFooter>
        </template>
    </Dialog>

    <ConfirmDeleteDialog
        :visible="confirmOpen"
        :header="deleteHeader"
        :loading="deleting"
        @cancel="confirmOpen = false"
        @confirm="emit('delete')"
    />
</template>

<style scoped>
.entry-form {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 4px 0;
}
</style>

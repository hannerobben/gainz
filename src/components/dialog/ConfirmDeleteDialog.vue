<script setup lang="ts">
defineProps<{visible: boolean; header: string; loading: boolean}>();
const emit = defineEmits<{cancel: []; confirm: []}>();
</script>

<template>
    <Dialog
        :visible="visible"
        :header="header"
        :modal="true"
        :closable="true"
        @update:visible="emit('cancel')"
    >
        <p class="confirm-text">This cannot be undone.</p>
        <template #footer>
            <Button label="Cancel" severity="secondary" text @click="emit('cancel')" />
            <Button label="Delete" severity="danger" :loading="loading" @click="emit('confirm')" />
        </template>
    </Dialog>
</template>

<style scoped lang="scss">
.confirm-text {
    margin: 0;
    color: var(--text-muted);
    font-size: 0.9rem;
}
</style>

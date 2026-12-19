<script setup lang="ts">
import {computed, onMounted, ref, watch} from 'vue';
import {storeToRefs} from 'pinia';
import {useUsersStore} from '../stores/users.store.ts';
import {useWorkoutTemplatesStore} from '../stores/workout-templates.store.ts';
import CreateWorkoutTemplateDialog from './CreateWorkoutTemplateDialog.vue';
import ExerciseRow from './ExerciseRow.vue';
import FabButton from './FabButton.vue';
import StateMessage from './StateMessage.vue';
import type {WorkoutTemplate} from '../model/workout-template.contract.ts';

const usersStore = useUsersStore();
const workoutTemplatesStore = useWorkoutTemplatesStore();
const {templates} = storeToRefs(workoutTemplatesStore);

const sortedTemplates = computed(() =>
    [...templates.value].sort((a, b) => {
        const dateDiff = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        return dateDiff !== 0 ? dateDiff : a.name.localeCompare(b.name);
    })
);

const dialogVisible = ref(false);
const selectedTemplate = ref<WorkoutTemplate | null>(null);

function openCreate() {
    selectedTemplate.value = null;
    dialogVisible.value = true;
}

function openEdit(template: WorkoutTemplate) {
    selectedTemplate.value = template;
    dialogVisible.value = true;
}

async function load() {
    if (!usersStore.activeUser) return;
    await workoutTemplatesStore.getAll(usersStore.activeUser.id);
}

onMounted(load);
watch(() => usersStore.activeUser?.id, load);

function onSaved() {
    dialogVisible.value = false;
    selectedTemplate.value = null;
    load();
}
</script>

<template>
    <div class="workouts-list">
        <StateMessage v-if="templates.length === 0" message="No templates yet. Tap + to create one." />

        <div v-else class="templates-grid">
            <Card v-for="template in sortedTemplates" :key="template.id" class="template-card" @click="openEdit(template)">
                <template #content>
                    <div class="template-card__body">
                        <span class="template-card__name">{{ template.name }}</span>
                        <div class="exercise-list">
                            <ExerciseRow
                                v-for="exercise in template.exercises"
                                :key="exercise.id"
                                :name="exercise.name"
                                :category="exercise.category"
                            />
                        </div>
                    </div>
                </template>
            </Card>
        </div>

        <FabButton label="New template" @click="openCreate" />

        <CreateWorkoutTemplateDialog
            :visible="dialogVisible"
            :existing-template="selectedTemplate"
            @close="dialogVisible = false; selectedTemplate = null"
            @saved="onSaved"
        />
    </div>
</template>

<style scoped>
.workouts-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.templates-grid {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.template-card {
    cursor: pointer;
}

.template-card__body {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.template-card__name {
    font-weight: 600;
    font-size: 0.95rem;
}

.exercise-list {
    display: flex;
    flex-direction: column;
    gap: 4px;
}
</style>

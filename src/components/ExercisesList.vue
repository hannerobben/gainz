<script setup lang="ts">
import {computed, onMounted, ref} from 'vue';
import {storeToRefs} from 'pinia';
import DOMPurify from 'dompurify';
import {CircleHelp} from 'lucide-vue-next';
import {useExercisesStore} from '../stores/exercises.store.ts';
import type {Equipment, Exercise, ExerciseCategory, MovementPattern} from '../model/exercise.contract.ts';
import {categoryColors, palette, sportColors} from '../theme/tokens.ts';
import {CATEGORY_LABEL} from '../theme/exercise-categories.ts';

const exercisesStore = useExercisesStore();
const {exercises} = storeToRefs(exercisesStore);

onMounted(() => exercisesStore.getAll());

const searchQuery = ref('');

const CATEGORY_ORDER: ExerciseCategory[] = ['push', 'pull', 'legs', 'core'];

const EQUIPMENT_COLORS: Record<Equipment, string> = {
    barbell: palette.goldDeep,
    dumbbell: sportColors.strength,
    machine: sportColors.running,
    cable: categoryColors.teal,
    bodyweight: categoryColors.violet,
    kettlebell: sportColors.football
};

const equipmentTagStyle = (equipment: Equipment) => ({
    backgroundColor: EQUIPMENT_COLORS[equipment],
    color: palette.text,
    border: 'none'
});

function toTitleCase(value: string): string {
    return value.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}


const selectedExercise = ref<Exercise | null>(null);

function sanitizedHowTo(html: string): string {
    return DOMPurify.sanitize(html);
}

const grouped = computed(() => {
    const query = searchQuery.value.toLowerCase();
    const sorted = [...exercises.value]
        .filter(e => e.name.toLowerCase().includes(query))
        .sort((a, b) => a.name.localeCompare(b.name));

    const map = new Map<ExerciseCategory, Map<MovementPattern, typeof sorted>>();

    for (const exercise of sorted) {
        if (!map.has(exercise.category)) {
            map.set(exercise.category, new Map());
        }
        const patternMap = map.get(exercise.category)!;
        if (!patternMap.has(exercise.movement_pattern)) {
            patternMap.set(exercise.movement_pattern, []);
        }
        patternMap.get(exercise.movement_pattern)!.push(exercise);
    }

    return CATEGORY_ORDER.filter(cat => map.has(cat)).map(cat => ({
        category: cat,
        patterns: [...map.get(cat)!.entries()].map(([pattern, items]) => ({pattern, items}))
    }));
});
</script>

<template>
    <div class="exercises-list">
        <IconField class="search-field">
            <InputIcon class="pi pi-search" />
            <InputText v-model="searchQuery" placeholder="Search exercises..." fluid />
        </IconField>

        <div v-for="group in grouped" :key="group.category" class="category-section">
            <h2 class="category-heading">{{ CATEGORY_LABEL[group.category] }}</h2>

            <div v-for="patternGroup in group.patterns" :key="patternGroup.pattern" class="pattern-section">
                <h3 class="pattern-heading">{{ toTitleCase(patternGroup.pattern) }}</h3>

                <div class="cards-list">
                    <Card v-for="exercise in patternGroup.items" :key="exercise.id" class="exercise-card" :class="{'has-how-to': exercise.how_to}" @click="exercise.how_to ? selectedExercise = exercise : undefined">
                        <template #content>
                            <div class="card-body">
                                <div class="card-main">
                                    <div class="name-row">
                                        <span class="exercise-name">{{ exercise.name }}</span>
                                        <CircleHelp v-if="exercise.how_to" :size="15" class="how-to-icon" />
                                    </div>
                                    <span v-if="exercise.description" class="exercise-description">
                                        {{ exercise.description }}
                                    </span>
                                </div>
                                <div class="card-tags">
                                    <Tag
                                        :value="toTitleCase(exercise.equipment)"
                                        :style="equipmentTagStyle(exercise.equipment)"
                                    />
                                    <Tag
                                        v-for="muscle in exercise.muscle_groups"
                                        :key="muscle"
                                        :value="toTitleCase(muscle)"
                                        severity="secondary"
                                    />
                                </div>
                            </div>
                        </template>
                    </Card>
                </div>
            </div>
        </div>
    </div>

    <Dialog
        :visible="!!selectedExercise"
        :header="selectedExercise?.name"
        :modal="true"
        :closable="true"
        @update:visible="selectedExercise = null"
    >
        <div v-if="selectedExercise" class="dialog-exercise-body">
            <div class="card-main">
                <span v-if="selectedExercise.description" class="exercise-description">
                    {{ selectedExercise.description }}
                </span>
                <div class="card-tags">
                    <Tag
                        :value="toTitleCase(selectedExercise.equipment)"
                        :style="equipmentTagStyle(selectedExercise.equipment)"
                    />
                    <Tag
                        v-for="muscle in selectedExercise.muscle_groups"
                        :key="muscle"
                        :value="toTitleCase(muscle)"
                        severity="secondary"
                    />
                </div>
            </div>
            <div
                v-if="selectedExercise.how_to"
                class="how-to-content"
                v-html="sanitizedHowTo(selectedExercise.how_to)"
            />
        </div>
    </Dialog>
</template>

<style scoped lang="scss">
.exercises-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.search-field {
    width: 100%;
}

.category-heading {
    margin: 0 0 4px;
    font-size: 1.1rem;
    font-weight: 700;
    color: var(--text);
    text-transform: uppercase;
    letter-spacing: 0.06em;
}

.pattern-section {
    margin-bottom: 16px;
}

.pattern-heading {
    @include eyebrow;
    margin: 0 0 8px;
}

.cards-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.exercise-card {
    border-radius: 10px;
}

:deep(.exercise-card .p-card-body) {
    padding: 12px;
}

.card-body {
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.card-main {
    display: flex;
    flex-direction: column;
    gap: 8px;

}

.name-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
}

.exercise-name {
    font-weight: 600;
    font-size: 0.95rem;
    color: var(--text);
}

.how-to-icon {
    flex-shrink: 0;
    color: var(--text-faint);
}

.exercise-description {
    font-size: 0.82rem;
    color: var(--text-muted);
    line-height: 1.4;
}

.card-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
}

:deep(.p-tag) {
    font-size: 0.7rem;
}

.exercise-card.has-how-to {
    cursor: pointer;
    transition: background 0.15s;

    &:hover {
        background: var(--glass-bg-hover);
    }
}

.dialog-exercise-body {
    display: flex;
    flex-direction: column;
}

.how-to-content {
    font-size: 0.9rem;
    line-height: 1.6;
    color: var(--text-muted);
    border-top: 1px solid var(--glass-border);
    margin-top: 16px;

    :deep(h2) {
        font-size: 1rem;
        font-weight: 700;
        margin: 0 0 8px;
        color: var(--accent);

        &:not(:first-child) {
            margin-top: 20px;
        }
    }

    :deep(ol),
    :deep(ul) {
        margin: 0;
        padding-left: 20px;
        display: flex;
        flex-direction: column;
        gap: 6px;
    }

    :deep(li) {
        color: var(--text-muted);
    }

    :deep(strong) {
        color: var(--text);
    }
}
</style>

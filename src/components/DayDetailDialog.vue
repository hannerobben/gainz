<script setup lang="ts">
import {computed} from 'vue';
import SportButton from './SportButton.vue';
import {formatLongDate} from '../utils/date.ts';
import {SPORT_BY_TYPE} from '../theme/sports.ts';

const props = defineProps<{date: Date | null; existingTypes: string[]}>();
const emit = defineEmits<{
    close: [];
    'open-strength-workout': [];
    'open-run': [];
    'open-walk': [];
    'open-football': [];
}>();

const visible = computed(() => props.date !== null);

const title = computed(() => formatLongDate(props.date));

const activities = [
    {sport: SPORT_BY_TYPE.strength, action: () => emit('open-strength-workout')},
    {sport: SPORT_BY_TYPE.running, action: () => emit('open-run')},
    {sport: SPORT_BY_TYPE.football, action: () => emit('open-football')},
    {sport: SPORT_BY_TYPE.steps, action: () => emit('open-walk')}
];
</script>

<template>
    <Dialog
        :visible="visible"
        :header="title"
        :modal="true"
        :closable="true"
        @update:visible="emit('close')"
    >
        <div class="activity-row">
            <SportButton
                v-for="activity in activities"
                :key="activity.sport.type"
                :sport="activity.sport"
                :active="props.existingTypes.includes(activity.sport.type)"
                size="lg"
                @click="activity.action"
            />
        </div>

        <template #footer>
            <Button label="Close" @click="emit('close')" />
        </template>
    </Dialog>
</template>

<style scoped>
.activity-row {
    display: grid;
    grid-template-columns: repeat(2, 72px);
    justify-content: center;
    gap: 24px;
    padding: 16px 0 0;
}
</style>

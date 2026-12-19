<script setup lang="ts">
import {ref} from 'vue';
import WorkoutTypeSelector from '../components/WorkoutTypeSelector.vue';
import StrengthDashboard from '../components/StrengthDashboard.vue';
import RunningDashboard from '../components/RunningDashboard.vue';
import StepsDashboard from '../components/StepsDashboard.vue';
import StickyBar from '../components/StickyBar.vue';
import StateMessage from '../components/StateMessage.vue';

const selectedType = ref(new Set<string>(['strength']));
</script>

<template>
    <div class="dashboard">
        <StickyBar>
            <WorkoutTypeSelector v-model="selectedType" single-select :show-football="false" />
        </StickyBar>

        <StrengthDashboard v-if="selectedType.has('strength')" />
        <RunningDashboard v-else-if="selectedType.has('running')" />
        <StepsDashboard v-else-if="selectedType.has('steps')" />

        <StateMessage v-else message="No data to show here yet." />
    </div>
</template>

<style scoped>
.dashboard {
    padding: 0 16px 16px;
    /* clip (not hidden) so this isn't a scroll container and the StickyBar sticks to the page scroll. */
    overflow-x: clip;
    display: flex;
    flex-direction: column;
    gap: 12px;
}
</style>

<script setup lang="ts">
import {computed, onMounted, ref, watch} from 'vue';
import {useUsersStore} from '../stores/users.store.ts';
import {WeightsApi} from '../supabase/weights.api.ts';
import type {Weight} from '../model/weight.contract.ts';
import LogWeightDialog from '../components/LogWeightDialog.vue';
import StateMessage from '../components/StateMessage.vue';
import FabButton from '../components/FabButton.vue';
import SummaryCard, {type SummaryStat} from '../components/dashboard/SummaryCard.vue';
import ChartFrame from '../components/dashboard/ChartFrame.vue';
import DataList from '../components/dashboard/DataList.vue';
import {palette} from '../theme/tokens.ts';
import {formatShortDate} from '../utils/date.ts';

const usersStore = useUsersStore();
const weights = ref<Weight[]>([]);
const loading = ref(true);
const dialogVisible = ref(false);
const editingWeight = ref<Weight | null>(null);

async function load() {
    if (!usersStore.activeUser) return;
    loading.value = true;
    weights.value = await WeightsApi.getAll(usersStore.activeUser.id);
    loading.value = false;
}

onMounted(load);
watch(() => usersStore.activeUser?.id, load);

function openAdd() {
    editingWeight.value = null;
    dialogVisible.value = true;
}

function openEdit(w: Weight) {
    editingWeight.value = w;
    dialogVisible.value = true;
}

function onSaved() {
    onClose();
    load();
}

function onClose() {
    dialogVisible.value = false;
    editingWeight.value = null;
}

const newestFirst = computed(() => [...weights.value].reverse());

const summaryStats = computed<SummaryStat[]>(() => {
    const values = weights.value.map(w => w.weight);
    return [
        {label: 'Current', value: values[values.length - 1], unit: 'kg'},
        {label: 'Lowest', value: Math.min(...values), unit: 'kg'},
        {label: 'Highest', value: Math.max(...values), unit: 'kg'}
    ];
});

const chartData = computed(() => ({
    labels: weights.value.map(w => w.date),
    datasets: [
        {
            label: 'Weight (kg)',
            data: weights.value.map(w => w.weight),
            borderColor: palette.gold,
            pointBackgroundColor: palette.gold,
            fill: false,
            tension: 0.3,
            pointRadius: 3
        }
    ]
}));

const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: {display: false},
        tooltip: {
            callbacks: {
                label: (ctx: {parsed: {y: number}}) => ` ${ctx.parsed.y.toFixed(1)} kg`
            }
        }
    },
    scales: {
        x: {display: false},
        y: {
            ticks: {callback: (v: number) => `${Number(v).toFixed(1)} kg`},
            border: {display: false}
        }
    }
};
</script>

<template>
    <div class="weight-page">
        <StateMessage
            v-if="loading || weights.length === 0"
            :loading="loading"
            message="No weight entries yet. Tap + to log your first entry."
        />

        <template v-else>
            <SummaryCard :stats="summaryStats">
                <ChartFrame>
                    <Chart type="line" :data="chartData" :options="chartOptions" />
                </ChartFrame>
            </SummaryCard>

            <DataList
                :headers="['Date', 'Weight']"
                columns="2fr 1fr"
                :rows="newestFirst"
                :row-key="w => w.id"
                clickable
                @row-click="openEdit"
            >
                <template #row="{row}">
                    <span>{{ formatShortDate(row.date) }}</span>
                    <span>{{ row.weight }} kg</span>
                </template>
            </DataList>
        </template>

        <FabButton label="Log weight" @click="openAdd" />
    </div>

    <LogWeightDialog
        :visible="dialogVisible"
        :existing-weight="editingWeight"
        @close="onClose"
        @saved="onSaved"
    />
</template>

<style scoped>
.weight-page {
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    min-height: 100%;
    box-sizing: border-box;
}
</style>

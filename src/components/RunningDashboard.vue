<script setup lang="ts">
import {ref, computed, onMounted, watch} from 'vue';
import {Crown} from 'lucide-vue-next';
import {useUsersStore} from '../stores/users.store.ts';
import {RunsApi} from '../supabase/runs.api.ts';
import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
dayjs.extend(isoWeek);
import StateMessage from './StateMessage.vue';
import SummaryCard, {type SummaryStat} from './dashboard/SummaryCard.vue';
import PanelCard from './dashboard/PanelCard.vue';
import StatTile from './dashboard/StatTile.vue';
import ChartFrame from './dashboard/ChartFrame.vue';
import DataList from './dashboard/DataList.vue';
import {palette, sportColors} from '../theme/tokens.ts';
import {withAlpha} from '../utils/color.ts';
import {formatShortDate} from '../utils/date.ts';

const RUN_COLOR = sportColors.running;

const usersStore = useUsersStore();

type RunEntry = {date: string; duration: number; seconds: number; distance: number};

const runs = ref<RunEntry[]>([]);
const loading = ref(true);

async function load() {
    if (!usersStore.activeUser) return;
    loading.value = true;
    runs.value = await RunsApi.getAll(usersStore.activeUser.id);
    loading.value = false;
}

onMounted(load);
watch(() => usersStore.activeUser?.id, load);

const totalDistance = computed(() =>
    Math.round(runs.value.reduce((sum, r) => sum + r.distance, 0) * 10) / 10
);

function totalMinutes(r: RunEntry): number {
    return r.duration + r.seconds / 60;
}

const avgPace = computed(() => {
    if (runs.value.length === 0) return null;
    const totalMins = runs.value.reduce((sum, r) => sum + totalMinutes(r), 0);
    const totalKm = runs.value.reduce((sum, r) => sum + r.distance, 0);
    if (totalKm === 0) return null;
    const paceMin = totalMins / totalKm;
    const mins = Math.floor(paceMin);
    const secs = Math.round((paceMin - mins) * 60);
    return `${mins}:${String(secs).padStart(2, '0')}`;
});

const summaryChartData = computed(() => ({
    labels: runs.value.map(r => r.date),
    datasets: [{
        label: 'Distance (km)',
        data: runs.value.map(r => r.distance),
        borderColor: RUN_COLOR,
        pointBackgroundColor: RUN_COLOR,
        fill: false,
        tension: 0.3,
        pointRadius: 3,
    }],
}));

const summaryChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: {display: false},
        tooltip: {
            callbacks: {
                label: (ctx: {parsed: {y: number}}) => ` ${ctx.parsed.y} km`,
            },
        },
    },
    scales: {
        x: {display: false},
        y: {
            ticks: {callback: (v: number) => `${parseFloat(v.toFixed(1))} km`},
            border: {display: false},
        },
    },
};

function formatRaceTime(minutes: number): string {
    const h = Math.floor(minutes / 60);
    const m = Math.floor(minutes % 60);
    const s = Math.round((minutes - Math.floor(minutes)) * 60);
    if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    return `${m}:${String(s).padStart(2, '0')}`;
}

const best5k = computed(() => {
    const eligible = runs.value.filter(r => r.distance >= 5);
    if (eligible.length === 0) return null;
    const best = eligible.reduce((b, r) => (totalMinutes(r) / r.distance) < (totalMinutes(b) / b.distance) ? r : b);
    return formatRaceTime((totalMinutes(best) / best.distance) * 5);
});

const best10k = computed(() => {
    const eligible = runs.value.filter(r => r.distance >= 10);
    if (eligible.length === 0) return null;
    const best = eligible.reduce((b, r) => (totalMinutes(r) / r.distance) < (totalMinutes(b) / b.distance) ? r : b);
    return formatRaceTime((totalMinutes(best) / best.distance) * 10);
});

const longestRun = computed(() => {
    if (runs.value.length === 0) return null;
    return Math.max(...runs.value.map(r => r.distance));
});

/** Total km per ISO week, keyed by the week's Monday (YYYY-MM-DD). */
const weeklyTotals = computed(() => {
    const weekMap = new Map<string, number>();
    for (const r of runs.value) {
        const key = dayjs(r.date).startOf('isoWeek').format('YYYY-MM-DD');
        weekMap.set(key, (weekMap.get(key) ?? 0) + r.distance);
    }
    return weekMap;
});

const bestWeek = computed(() => {
    if (runs.value.length === 0) return null;
    return Math.round(Math.max(...weeklyTotals.value.values()) * 10) / 10;
});

const weeklyDistance = computed(() => {
    if (runs.value.length === 0) return null;
    const total = [...weeklyTotals.value.values()].reduce((sum, d) => sum + d, 0);
    return Math.round((total / weeklyTotals.value.size) * 10) / 10;
});

const runsPerWeek = computed(() => {
    if (runs.value.length === 0) return null;
    if (runs.value.length === 1) return 1;
    const first = dayjs(runs.value[0].date);
    const last = dayjs(runs.value[runs.value.length - 1].date);
    const weeks = Math.max(1, last.diff(first, 'week') + 1);
    return Math.round((runs.value.length / weeks) * 10) / 10;
});

const weeklyBarData = computed(() => {
    const weekMap = new Map(
        [...weeklyTotals.value].map(([week, km]) => [week, Math.round(km * 10) / 10])
    );
    const sorted = [...weekMap.keys()].sort();
    const entries: [string, number][] = [];
    let current = dayjs(sorted[0]).startOf('isoWeek');
    const lastRun = dayjs(sorted[sorted.length - 1]).startOf('isoWeek');
    const thisWeek = dayjs().startOf('isoWeek');
    const last = lastRun.isAfter(thisWeek) ? lastRun : thisWeek;
    while (!current.isAfter(last)) {
        const key = current.format('YYYY-MM-DD');
        entries.push([key, weekMap.get(key) ?? 0]);
        current = current.add(1, 'week');
    }
    if (entries.length > 30) entries.splice(0, entries.length - 30);
    return {
        labels: entries.map(([k]) => dayjs(k).format('MMM D')),
        datasets: [{
            data: entries.map(([, v]) => v),
            backgroundColor: RUN_COLOR,
            borderRadius: 4,
            borderSkipped: false,
        }],
    };
});

const weeklyBarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: {display: false},
        tooltip: {
            callbacks: {
                label: (ctx: {parsed: {y: number}}) => ` ${ctx.parsed.y} km`,
            },
        },
    },
    scales: {
        x: {grid: {display: false}, ticks: {font: {size: 10}}},
        y: {
            ticks: {callback: (v: number) => `${v}`, font: {size: 10}},
            border: {display: false},
        },
    },
};

function formatDuration(run: RunEntry): string {
    const totalSecs = run.duration * 60 + run.seconds;
    const h = Math.floor(totalSecs / 3600);
    const m = Math.floor((totalSecs % 3600) / 60);
    const s = totalSecs % 60;
    if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    return `${m}:${String(s).padStart(2, '0')}`;
}

function pace(run: RunEntry): string {
    if (run.distance === 0) return '—';
    const paceMin = totalMinutes(run) / run.distance;
    const mins = Math.floor(paceMin);
    const secs = Math.round((paceMin - mins) * 60);
    return `${mins}:${String(secs).padStart(2, '0')} /km`;
}

const scatterChartData = computed(() => {
    const points = runs.value
        .filter(r => totalMinutes(r) > 0 && r.distance > 0)
        .map(r => ({
            x: Math.round(r.distance * 10) / 10,
            y: Math.round((r.distance / totalMinutes(r)) * 60 * 10) / 10,
            date: r.date,
        }));

    const datasets: object[] = [{
        data: points,
        backgroundColor: RUN_COLOR,
        pointRadius: 5,
        pointHoverRadius: 7,
    }];

    if (points.length >= 2) {
        const n = points.length;
        const sumX = points.reduce((s, p) => s + p.x, 0);
        const sumY = points.reduce((s, p) => s + p.y, 0);
        const sumXY = points.reduce((s, p) => s + p.x * p.y, 0);
        const sumX2 = points.reduce((s, p) => s + p.x * p.x, 0);
        const m = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
        const b = (sumY - m * sumX) / n;
        const xs = points.map(p => p.x);
        const minX = Math.min(...xs);
        const maxX = Math.max(...xs);
        datasets.push({
            data: [{x: minX, y: m * minX + b}, {x: maxX, y: m * maxX + b}],
            showLine: true,
            borderColor: withAlpha(RUN_COLOR, 0.45),
            borderWidth: 2,
            borderDash: [5, 5],
            pointRadius: 0,
            fill: false,
            tension: 0,
        });
    }

    return {datasets};
});

const scatterChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: {display: false},
        tooltip: {
            filter: (item: {datasetIndex: number}) => item.datasetIndex === 0,
            callbacks: {
                label: (ctx: {raw: {x: number; y: number; date: string}}) =>
                    ` ${dayjs(ctx.raw.date).format('MMM D')} · ${ctx.raw.x} km · ${ctx.raw.y} km/h`,
            },
        },
    },
    scales: {
        x: {
            ticks: {font: {size: 10}, callback: (v: number) => `${parseFloat(v.toFixed(1))} km`},
            border: {display: false},
        },
        y: {
            ticks: {font: {size: 10}, callback: (v: number) => `${parseFloat(v.toFixed(1))}`},
            border: {display: false},
        },
    },
};
const summaryStats = computed<SummaryStat[]>(() => [
    {label: 'Distance', value: totalDistance.value, unit: 'km'},
    {label: 'Avg Pace', value: avgPace.value ?? '—', unit: '/km'},
    {label: 'Runs', value: runs.value.length}
]);

const newestFirst = computed(() => [...runs.value].reverse());
</script>

<template>
    <StateMessage
        v-if="loading || runs.length === 0"
        :loading="loading"
        message="No runs logged yet. Start tracking to see your progress."
    />

    <div v-else class="running-dashboard">
        <SummaryCard :stats="summaryStats">
            <ChartFrame>
                <Chart type="line" :data="summaryChartData" :options="summaryChartOptions" />
            </ChartFrame>
        </SummaryCard>

        <PanelCard>
            <template #actions>
                <span class="records-title">
                    <Crown :size="16" :color="palette.gold" />
                    Records
                </span>
            </template>
            <div class="metrics-grid">
                <StatTile label="Best 5K" :value="best5k ?? '—'" size="lg" />
                <StatTile label="Best 10K" :value="best10k ?? '—'" size="lg" />
                <StatTile
                    label="Longest run"
                    :value="longestRun ?? '—'"
                    :unit="longestRun ? 'km' : undefined"
                    size="lg"
                />
                <StatTile
                    label="Best week"
                    :value="bestWeek ?? '—'"
                    :unit="bestWeek ? 'km' : undefined"
                    size="lg"
                />
            </div>
        </PanelCard>

        <PanelCard title="Distance per week">
            <ChartFrame :height="140">
                <Chart type="bar" :data="weeklyBarData" :options="weeklyBarOptions" />
            </ChartFrame>
        </PanelCard>

        <PanelCard title="Averages">
            <div class="metrics-grid">
                <StatTile
                    label="Weekly distance"
                    :value="weeklyDistance ?? '—'"
                    :unit="weeklyDistance ? 'km' : undefined"
                    size="lg"
                />
                <StatTile label="Runs / week" :value="runsPerWeek ?? '—'" size="lg" />
            </div>
        </PanelCard>

        <PanelCard title="Distance vs Speed">
            <ChartFrame :height="180">
                <Chart type="scatter" :data="scatterChartData" :options="scatterChartOptions" />
            </ChartFrame>
        </PanelCard>

        <DataList
            :headers="['Date', 'KM', 'Time', 'Pace']"
            columns="2fr 1fr 1fr 1.5fr"
            :rows="newestFirst"
            :row-key="run => run.date"
        >
            <template #row="{row}">
                <span>{{ formatShortDate(row.date) }}</span>
                <span>{{ row.distance }} km</span>
                <span>{{ formatDuration(row) }}</span>
                <span>{{ pace(row) }}</span>
            </template>
        </DataList>
    </div>
</template>

<style scoped lang="scss">
.running-dashboard {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.records-title {
    @include eyebrow;
    display: flex;
    align-items: center;
    gap: 5px;
    color: var(--accent);
}

.metrics-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
}
</style>

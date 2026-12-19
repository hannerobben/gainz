<script setup lang="ts">
import {ref, computed, onMounted, watch} from 'vue';
import {useUsersStore} from '../stores/users.store.ts';
import {WalksApi} from '../supabase/walks.api.ts';
import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
dayjs.extend(isoWeek);
import StateMessage from './StateMessage.vue';
import YearSelector from './YearSelector.vue';
import SummaryCard, {type SummaryStat} from './dashboard/SummaryCard.vue';
import PanelCard from './dashboard/PanelCard.vue';
import StatTile from './dashboard/StatTile.vue';
import ChartFrame from './dashboard/ChartFrame.vue';
import {sportColors} from '../theme/tokens.ts';
import {stepsColor} from '../theme/sports.ts';
import {withAlpha} from '../utils/color.ts';

const STEPS_COLOR = sportColors.steps;

const usersStore = useUsersStore();

const currentYear = new Date().getFullYear();
const selectedYear = ref(currentYear);

const stepsData = ref<{date: string; stepCount: number}[]>([]);
const loading = ref(true);
const viewMode = ref<'daily' | 'weekly' | 'monthly'>('daily');
const VIEW_OPTIONS = [
    {label: 'Daily', value: 'daily'},
    {label: 'Weekly', value: 'weekly'},
    {label: 'Monthly', value: 'monthly'}
];
const DAILY_GOAL = 8000;
const WEEK_DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const;

async function load() {
    if (!usersStore.activeUser) return;
    loading.value = true;
    stepsData.value = await WalksApi.getDates(usersStore.activeUser.id, selectedYear.value);
    loading.value = false;
}

onMounted(load);
watch(selectedYear, load);
watch(() => usersStore.activeUser?.id, load);

const dateRange = computed(() => {
    const start = dayjs(`${selectedYear.value}-01-01`);
    const end =
        selectedYear.value === currentYear
            ? dayjs()
            : dayjs(`${selectedYear.value}-12-31`);
    const dates: string[] = [];
    let cur = start;
    while (cur.isBefore(end) || cur.isSame(end, 'day')) {
        dates.push(cur.format('YYYY-MM-DD'));
        cur = cur.add(1, 'day');
    }
    return dates;
});

const stepMap = computed(() => new Map(stepsData.value.map(s => [s.date, s.stepCount])));

const dailySteps = computed(() => dateRange.value.map(d => stepMap.value.get(d) ?? 0));

const weeklyAgg = computed(() => {
    const totals = new Map<string, number>();
    const counts = new Map<string, number>();
    const labels: string[] = [];
    for (const date of dateRange.value) {
        const key = dayjs(date).startOf('isoWeek').format('YYYY-MM-DD');
        if (!totals.has(key)) {
            labels.push(date);
            totals.set(key, 0);
            counts.set(key, 0);
        }
        if (stepMap.value.has(date)) {
            totals.set(key, totals.get(key)! + stepMap.value.get(date)!);
            counts.set(key, counts.get(key)! + 1);
        }
    }
    const steps = labels.map((_, i) => {
        const key = dayjs(labels[i]).startOf('isoWeek').format('YYYY-MM-DD');
        const count = counts.get(key)!;
        return count > 0 ? Math.round(totals.get(key)! / count) : 0;
    });
    return {labels, steps};
});

const monthlyAgg = computed(() => {
    const totals = new Map<string, number>();
    const counts = new Map<string, number>();
    const labels: string[] = [];
    for (const date of dateRange.value) {
        const key = dayjs(date).format('YYYY-MM');
        if (!totals.has(key)) {
            labels.push(key);
            totals.set(key, 0);
            counts.set(key, 0);
        }
        if (stepMap.value.has(date)) {
            totals.set(key, totals.get(key)! + stepMap.value.get(date)!);
            counts.set(key, counts.get(key)! + 1);
        }
    }
    const steps = labels.map(key => {
        const count = counts.get(key)!;
        return count > 0 ? Math.round(totals.get(key)! / count) : 0;
    });
    return {labels, steps};
});

const daysLogged = computed(() => stepsData.value.filter(s => s.stepCount > 0).length);

const avgSteps = computed(() => {
    if (daysLogged.value === 0) return null;
    const total = stepsData.value.reduce((sum, s) => sum + s.stepCount, 0);
    return Math.round(total / daysLogged.value);
});

const bestDay = computed(() =>
    stepsData.value.length === 0 ? null : Math.max(...stepsData.value.map(s => s.stepCount))
);

const goalDays = computed(() => stepsData.value.filter(s => s.stepCount >= DAILY_GOAL).length);

const bestStreak = computed(() => {
    const sorted = stepsData.value
        .filter(s => s.stepCount >= DAILY_GOAL)
        .map(s => s.date)
        .sort();
    if (sorted.length === 0) return 0;
    let best = 1;
    let current = 1;
    for (let i = 1; i < sorted.length; i++) {
        if (dayjs(sorted[i]).diff(dayjs(sorted[i - 1]), 'day') === 1) {
            best = Math.max(best, ++current);
        } else {
            current = 1;
        }
    }
    return best;
});

const currentWeekSteps = computed(() => {
    if (selectedYear.value !== currentYear) return 0;
    const start = dayjs().startOf('isoWeek');
    return dateRange.value
        .filter(d => !dayjs(d).isBefore(start))
        .reduce((sum, d) => sum + (stepMap.value.get(d) ?? 0), 0);
});

const weekDailyAvg = computed(() => {
    if (selectedYear.value !== currentYear) return 0;
    const start = dayjs().startOf('isoWeek');
    const today = dayjs();
    const pastDays = dateRange.value.filter(d => {
        const day = dayjs(d);
        return !day.isBefore(start) && day.isBefore(today, 'day');
    });
    if (pastDays.length === 0) return 0;
    const total = pastDays.reduce((sum, d) => sum + (stepMap.value.get(d) ?? 0), 0);
    return Math.round(total / pastDays.length);
});

const weekProgress = computed(() => Math.min((currentWeekSteps.value / (DAILY_GOAL * 7)) * 100, 100));

const currentWeekDays = computed(() => {
    const today = dayjs();
    const dow = today.day();
    const monday = today.subtract(dow === 0 ? 6 : dow - 1, 'day');
    return Array.from({length: 7}, (_, i) => {
        const day = monday.add(i, 'day');
        const dateStr = day.format('YYYY-MM-DD');
        const isFuture = day.isAfter(today, 'day');
        return {
            label: WEEK_DAY_LABELS[i],
            steps: isFuture ? null : (stepMap.value.get(dateStr) ?? 0),
            isFuture,
            isToday: day.isSame(today, 'day'),
        };
    });
});

function buildDatasets(steps: number[], goals: number[]) {
    return [
        {
            type: 'bar' as const,
            data: steps,
            backgroundColor: steps.map((s, i) => (s >= goals[i] ? STEPS_COLOR : withAlpha(STEPS_COLOR, 0.5))),
            borderRadius: 2,
            borderSkipped: false,
        },
        {
            type: 'line' as const,
            data: goals,
            borderColor: withAlpha(STEPS_COLOR, 0.55),
            borderWidth: 1.5,
            borderDash: [6, 3],
            pointRadius: 0,
            fill: false,
        },
    ];
}

const chartData = computed(() => {
    if (viewMode.value === 'weekly') {
        const {labels, steps} = weeklyAgg.value;
        return {labels, datasets: buildDatasets(steps, Array(labels.length).fill(DAILY_GOAL))};
    }
    if (viewMode.value === 'monthly') {
        const {labels, steps} = monthlyAgg.value;
        return {labels, datasets: buildDatasets(steps, Array(labels.length).fill(DAILY_GOAL))};
    }
    return {
        labels: dateRange.value,
        datasets: buildDatasets(dailySteps.value, Array(dateRange.value.length).fill(DAILY_GOAL)),
    };
});

const chartHeight = computed(() => {
    if (viewMode.value === 'weekly') return Math.max(250, weeklyAgg.value.labels.length * 14);
    if (viewMode.value === 'monthly') return Math.max(200, monthlyAgg.value.labels.length * 28);
    return Math.max(450, dateRange.value.length * 8);
});

const chartOptions = computed(() => ({
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y' as const,
    plugins: {
        legend: {display: false},
        tooltip: {
            filter: (item: {datasetIndex: number}) => item.datasetIndex === 0,
            callbacks: {
                title: (items: {label: string}[]) => {
                    const lbl = items[0].label;
                    if (viewMode.value === 'weekly') return `Week of ${dayjs(lbl).format('MMM D, YYYY')}`;
                    if (viewMode.value === 'monthly') return dayjs(lbl).format('MMMM YYYY');
                    return dayjs(lbl).format('MMM D, YYYY');
                },
                label: (ctx: {parsed: {x: number}}) =>
                    viewMode.value === 'daily'
                        ? ` ${ctx.parsed.x.toLocaleString()} steps`
                        : ` ${ctx.parsed.x.toLocaleString()} avg steps/day`,
            },
        },
    },
    scales: {
        x: {
            max: viewMode.value === 'weekly'
                ? (weeklyAgg.value.steps.length > 0 ? Math.max(...weeklyAgg.value.steps) : undefined)
                : viewMode.value === 'monthly'
                ? (monthlyAgg.value.steps.length > 0 ? Math.max(...monthlyAgg.value.steps) : undefined)
                : (bestDay.value ?? undefined),
            ticks: {
                font: {size: 10},
                callback: (v: number) => (v >= 1000 ? `${parseFloat((v / 1000).toFixed(1))}k` : `${v}`),
            },
            border: {display: false},
        },
        y: {
            reverse: true,
            grid: {display: false},
            border: {display: false},
            ticks: {
                font: {size: 9},
                callback: (value: number) => {
                    if (viewMode.value === 'weekly') {
                        const date = weeklyAgg.value.labels[value];
                        if (!date) return '';
                        if (value === 0) return dayjs(date).format('MMM');
                        const prev = weeklyAgg.value.labels[value - 1];
                        return dayjs(date).month() !== dayjs(prev).month() ? dayjs(date).format('MMM') : '';
                    }
                    if (viewMode.value === 'monthly') {
                        const label = monthlyAgg.value.labels[value];
                        return label ? dayjs(label).format('MMM') : '';
                    }
                    const date = dateRange.value[value];
                    if (!date) return '';
                    return dayjs(date).date() === 1 ? dayjs(date).format('MMM') : '';
                },
            },
        },
    },
}));

function fmt(n: number): string {
    return n.toLocaleString();
}

function fmtShort(n: number): string {
    return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${n}`;
}
const summaryStats = computed<SummaryStat[]>(() => [
    {label: 'Avg Steps', value: avgSteps.value !== null ? fmt(avgSteps.value) : '—'},
    {label: 'Best Day', value: bestDay.value !== null ? fmt(bestDay.value) : '—'},
    {label: 'Goal Days 8k', value: goalDays.value, unit: `/ ${daysLogged.value}`},
    {label: 'Best Streak 8k', value: bestStreak.value, unit: 'days'}
]);
</script>

<template>
    <StateMessage v-if="loading" loading />

    <div v-else class="steps-dashboard">
        <YearSelector v-model="selectedYear" />

        <StateMessage
            v-if="stepsData.length === 0"
            :message="`No steps logged for ${selectedYear}. Start tracking to see your progress.`"
        />

        <template v-else>
            <SummaryCard :stats="summaryStats" :columns="2" />

            <PanelCard v-if="selectedYear === currentYear" title="Current Week">
                <div class="week-stats">
                    <StatTile label="Daily Avg" :value="fmt(weekDailyAvg)" size="lg" />
                    <StatTile label="Total Steps" :value="fmt(currentWeekSteps)" size="lg" />
                </div>
                <div class="progress-label">
                    <span>Progress to {{ fmt(DAILY_GOAL * 7) }}</span>
                    <span>{{ fmt(currentWeekSteps) }} / {{ fmt(DAILY_GOAL * 7) }}</span>
                </div>
                <div class="progress-track">
                    <div class="progress-fill" :style="{width: weekProgress + '%'}"></div>
                </div>
                <div class="week-days">
                    <div
                        v-for="(day, i) in currentWeekDays"
                        :key="i"
                        class="week-day"
                        :class="{
                            'week-day--today': day.isToday,
                            'week-day--future': day.isFuture,
                            'week-day--active': !!day.steps
                        }"
                        :style="day.steps ? {backgroundColor: stepsColor(day.steps)} : undefined"
                    >
                        <span class="week-day__label">{{ day.label }}</span>
                        <span class="week-day__steps">
                            {{ day.isFuture ? '-' : fmtShort(day.steps ?? 0) }}
                        </span>
                    </div>
                </div>
            </PanelCard>

            <PanelCard>
                <SelectButton
                    v-model="viewMode"
                    class="view-toggle"
                    :options="VIEW_OPTIONS"
                    option-label="label"
                    option-value="value"
                    :allow-empty="false"
                />
                <div class="chart-heading eyebrow">{{ viewMode }} steps</div>
                <ChartFrame :height="chartHeight">
                    <Chart type="bar" :data="chartData" :options="chartOptions" />
                </ChartFrame>
            </PanelCard>
        </template>
    </div>
</template>

<style scoped lang="scss">
.steps-dashboard {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.week-stats {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    margin-bottom: 12px;
}

.progress-label {
    display: flex;
    justify-content: space-between;
    font-size: 0.72rem;
    color: var(--text-muted);
    margin-bottom: 6px;
}

.progress-track {
    height: 8px;
    background: var(--glass-bg);
    border-radius: var(--radius-pill);
    overflow: hidden;
}

.progress-fill {
    height: 100%;
    background: var(--sport-steps);
    border-radius: var(--radius-pill);
    transition: width 0.4s ease;
}

.week-days {
    display: flex;
    gap: 12px;
    margin-top: 12px;
}

.week-day {
    @include glass(subtle);
    flex: 1;
    aspect-ratio: 1;
    border-radius: 50%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 1px;
    color: var(--text-faint);
}

.week-day--active {
    @include gloss;
    color: var(--on-fill);
}

.week-day--today {
    @include today-ring;
}

.week-day--future {
    opacity: 0.5;
}

.week-day__label {
    font-size: 0.5rem;
    font-weight: 700;
    line-height: 1;
}

.week-day__steps {
    font-size: 0.45rem;
    line-height: 1;
}

.view-toggle {
    display: flex;
    margin-bottom: 12px;

    :deep(.p-togglebutton) {
        flex: 1;
    }
}

.chart-heading {
    text-align: center;
    margin-bottom: 10px;
}

// Chart.js sizes the canvas from the frame's fixed height.
:deep(.chart-frame > div),
:deep(.chart-frame canvas) {
    height: 100% !important;
}
</style>

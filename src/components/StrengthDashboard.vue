<script setup lang="ts">
import {ref, computed, onMounted, reactive, watch} from 'vue';
import {useUsersStore} from '../stores/users.store.ts';
import {WorkoutApi, type ExerciseProgression} from '../supabase/workout.api.ts';
import ExerciseCardStats from './ExerciseCardStats.vue';
import Popover from 'primevue/popover';
import dayjs from 'dayjs';
import {ChevronDown, ChevronUp, ChevronRight, Info} from 'lucide-vue-next';
import StateMessage from './StateMessage.vue';
import SummaryCard, {type SummaryStat} from './dashboard/SummaryCard.vue';
import PanelCard from './dashboard/PanelCard.vue';
import ChartFrame from './dashboard/ChartFrame.vue';
import {palette, sportColors} from '../theme/tokens.ts';
import {CATEGORY_COLOR, CATEGORY_LABEL} from '../theme/exercise-categories.ts';
import type {ExerciseCategory} from '../model/exercise.contract.ts';
import {formatShortDate} from '../utils/date.ts';

const usersStore = useUsersStore();

const progressions = ref<ExerciseProgression[]>([]);
const loading = ref(true);
const expandedHistory = reactive<Record<string, boolean>>({});
const expandedCards = reactive<Record<string, boolean>>({});

function toggleHistory(id: string) {
    expandedHistory[id] = !expandedHistory[id];
}

function toggleCard(id: string) {
    expandedCards[id] = !expandedCards[id];
}

function expandAll() {
    for (const p of progressions.value) expandedCards[p.exerciseId] = true;
}

function collapseAll() {
    for (const p of progressions.value) expandedCards[p.exerciseId] = false;
}

function daysAgoLabel(date: string): string {
    const d = dayjs().diff(dayjs(date), 'day');
    if (d === 0) return 'today';
    if (d === 1) return '1 day ago';
    return `${d} days ago`;
}

function formatSets(sets: {load: number; reps: number}[], isBodyweight: boolean): {text: string; badge: number | null}[] {
    if (sets.length === 0) return [];
    const groups: {text: string; count: number}[] = [];
    for (const set of sets) {
        const text = isBodyweight ? `${set.reps} reps` : `${set.load} kg × ${set.reps}`;
        const last = groups[groups.length - 1];
        if (last && last.text === text) {
            last.count++;
        } else {
            groups.push({text, count: 1});
        }
    }
    return groups.map(g => ({text: g.text, badge: g.count > 1 ? g.count : null}));
}

const trainingStats = computed(() => {
    const allDates = new Set<string>();
    for (const p of progressions.value) {
        for (const dp of p.dataPoints) allDates.add(dp.date);
    }
    const daysTrained = allDates.size;
    const weeks = new Set([...allDates].map(d => dayjs(d).startOf('week').format('YYYY-MM-DD')));
    const weeksTrained = weeks.size;
    const avgPerWeek = weeksTrained > 0 ? +(daysTrained / weeksTrained).toFixed(1) : 0;
    return {weeksTrained, daysTrained, avgPerWeek};
});

const varietyChartData = computed(() => {
    const counts = new Map<string, number>();
    for (const p of progressions.value) {
        counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
    }
    const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
    return {
        labels: sorted.map(([cat]) => CATEGORY_LABEL[cat as ExerciseCategory] ?? cat),
        datasets: [{
            data: sorted.map(([, count]) => count),
            backgroundColor: sorted.map(
                ([cat]) => CATEGORY_COLOR[cat as ExerciseCategory] ?? palette.textFaint
            ),
            borderWidth: 0
        }]
    };
});

const varietyChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '65%',
    plugins: {
        legend: {
            position: 'left' as const,
            labels: {color: palette.text, font: {size: 12}, padding: 12, boxWidth: 12}
        },
        tooltip: {
            callbacks: {
                label: (ctx: {parsed: number}) => ` ${ctx.parsed} exercises`
            }
        }
    }
};

async function load() {
    if (!usersStore.activeUser) return;
    loading.value = true;
    const result = await WorkoutApi.getStrengthProgression(usersStore.activeUser.id);
    progressions.value = result.sort((a, b) => b.dataPoints.length - a.dataPoints.length);
    loading.value = false;
}

onMounted(load);
watch(() => usersStore.activeUser?.id, load);

const strengthTrend = computed(() => {
    const changes: number[] = [];
    for (const p of progressions.value) {
        if (p.isBodyweight || p.dataPoints.length < 2) continue;
        const recent = p.dataPoints.slice(-4);
        const prev = p.dataPoints.slice(-8, -4);
        if (prev.length === 0) continue;
        const recentAvg = recent.reduce((s, dp) => s + dp.e1rm, 0) / recent.length;
        const prevAvg = prev.reduce((s, dp) => s + dp.e1rm, 0) / prev.length;
        if (prevAvg === 0) continue;
        changes.push((recentAvg - prevAvg) / prevAvg * 100);
    }
    if (changes.length === 0) return null;
    return changes.reduce((a, b) => a + b, 0) / changes.length;
});

const atPrCount = computed(() => {
    let count = 0;
    for (const p of progressions.value) {
        if (p.dataPoints.length === 0) continue;
        const max = Math.max(...p.dataPoints.map(dp => dp.e1rm));
        if (p.dataPoints[p.dataPoints.length - 1].e1rm >= max) count++;
    }
    return count;
});

const volumeTrend = computed(() => {
    const volumeByDate = new Map<string, number>();
    for (const p of progressions.value) {
        for (const dp of p.dataPoints) {
            const vol = dp.sets.reduce((sum, s) => sum + (s.load ?? 0) * (s.reps ?? 0), 0);
            volumeByDate.set(dp.date, (volumeByDate.get(dp.date) ?? 0) + vol);
        }
    }
    const sorted = [...volumeByDate.entries()].sort((a, b) => a[0].localeCompare(b[0]));
    if (sorted.length < 5) return null;
    const recent = sorted.slice(-4);
    const prev = sorted.slice(-8, -4);
    if (prev.length === 0) return null;
    const recentAvg = recent.reduce((s, [, v]) => s + v, 0) / recent.length;
    const prevAvg = prev.reduce((s, [, v]) => s + v, 0) / prev.length;
    if (prevAvg === 0) return null;
    return (recentAvg - prevAvg) / prevAvg * 100;
});

const infoPopover = ref();
const infoText = ref('');

function showInfo(event: MouseEvent, text: string) {
    infoText.value = text;
    infoPopover.value.toggle(event);
}

const recentMomentum = computed(() => {
    const cutoff = dayjs().subtract(30, 'day').format('YYYY-MM-DD');
    let count = 0;
    for (const p of progressions.value) {
        const historical = p.dataPoints.filter(dp => dp.date < cutoff);
        const recent = p.dataPoints.filter(dp => dp.date >= cutoff);
        if (historical.length === 0 || recent.length === 0) continue;
        const historicalMax = Math.max(...historical.map(dp => dp.e1rm));
        const recentMax = Math.max(...recent.map(dp => dp.e1rm));
        if (recentMax > historicalMax) count++;
    }
    return count;
});

const trendingUp = computed(() => {
    let count = 0;
    for (const p of progressions.value) {
        if (p.dataPoints.length < 2) continue;
        const last = p.dataPoints[p.dataPoints.length - 1];
        const prev = p.dataPoints[p.dataPoints.length - 2];
        if (last.e1rm > prev.e1rm) count++;
    }
    return count;
});

function formatTrend(val: number | null): string {
    if (val === null) return '—';
    const sign = val >= 0 ? '+' : '';
    return `${sign}${val.toFixed(1)}%`;
}

function trendClass(val: number | null): string {
    if (val === null || val === 0) return '';
    return val > 0 ? 'trend-up' : 'trend-down';
}

function chartData(progression: ExerciseProgression) {
    return {
        labels: progression.dataPoints.map(p => p.date),
        datasets: [{
            label: 'e1RM (kg)',
            data: progression.dataPoints.map(p => p.e1rm),
            borderColor: sportColors.strength,
            pointBackgroundColor: sportColors.strength,
            fill: false,
            tension: 0.3,
            pointRadius: 4,
        }],
    };
}

function chartOptions(isBodyweight: boolean) {
    return {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {display: false},
            tooltip: {
                callbacks: {
                    label: (ctx: {parsed: {y: number}}) =>
                        isBodyweight
                            ? `${ctx.parsed.y.toFixed(1)} reps`
                            : `${ctx.parsed.y.toFixed(1)} kg`,
                },
            },
        },
        scales: {
            x: {grid: {display: false}, ticks: {display: false}},
            y: {
                title: {display: true, text: isBodyweight ? 'Max Reps' : 'e1RM (kg)'},
                ticks: {
                    callback: (v: number) =>
                        isBodyweight ? `${v.toFixed(1)}` : `${v.toFixed(1)} kg`,
                },
            },
        },
    };
}
const trainingSummary = computed<SummaryStat[]>(() => [
    {label: 'Weeks trained', value: trainingStats.value.weeksTrained},
    {label: 'Days trained', value: trainingStats.value.daysTrained},
    {label: 'Avg / week', value: trainingStats.value.avgPerWeek}
]);
</script>

<template>
    <StateMessage
        v-if="loading || progressions.length === 0"
        :loading="loading"
        message="No strength workouts logged yet. Start tracking to see your progression."
    />

    <div v-else class="strength-dashboard">
        <SummaryCard :stats="trainingSummary">
            <div class="variety-label eyebrow">Exercise Variety</div>
            <ChartFrame :height="120">
                <Chart type="doughnut" :data="varietyChartData" :options="varietyChartOptions" />
            </ChartFrame>
        </SummaryCard>

        <Popover ref="infoPopover">
            <p class="info-popover-text">{{ infoText }}</p>
        </Popover>

        <PanelCard>
            <div class="trend-group">
                <div class="trend-item">
                    <span class="trend-item__label">
                        Strength trend
                        <button type="button" class="metric-info" @click="showInfo($event, 'Average % change in estimated 1RM between your last 4 sessions and the 4 before that, across all weighted exercises with enough history.')"><Info :size="13" /></button>
                    </span>
                    <span class="trend-item__value" :class="trendClass(strengthTrend)">{{ formatTrend(strengthTrend) }}</span>
                </div>
                <div class="trend-group__divider"></div>
                <div class="trend-item">
                    <span class="trend-item__label">
                        Volume trend
                        <button type="button" class="metric-info" @click="showInfo($event, 'Compares average total training volume (load × reps across all exercises) of your last 4 sessions vs the 4 before that.')"><Info :size="13" /></button>
                    </span>
                    <span class="trend-item__value" :class="trendClass(volumeTrend)">{{ formatTrend(volumeTrend) }}</span>
                </div>
            </div>

            <div class="progress-card__divider"></div>

            <div class="score-group">
                <div class="score-row">
                    <span class="score-row__label">
                        At PR
                        <button type="button" class="metric-info" @click="showInfo($event, 'Number of exercises where your most recent session equals your all-time best estimated 1RM.')"><Info :size="13" /></button>
                    </span>
                    <div class="score-row__bar"><div class="score-row__fill" :style="{width: `${progressions.length ? atPrCount / progressions.length * 100 : 0}%`}"></div></div>
                    <span class="score-row__fraction">{{ atPrCount }}/{{ progressions.length }}</span>
                </div>
                <div class="score-row">
                    <span class="score-row__label">
                        Recent momentum
                        <button type="button" class="metric-info" @click="showInfo($event, 'Exercises that hit a new personal best e1RM in the last 30 days, compared to all sessions before that.')"><Info :size="13" /></button>
                    </span>
                    <div class="score-row__bar"><div class="score-row__fill" :style="{width: `${progressions.length ? recentMomentum / progressions.length * 100 : 0}%`}"></div></div>
                    <span class="score-row__fraction">{{ recentMomentum }}/{{ progressions.length }}</span>
                </div>
                <div class="score-row">
                    <span class="score-row__label">
                        Trending up
                        <button type="button" class="metric-info" @click="showInfo($event, 'Exercises where the most recent session\'s e1RM was higher than the session before it.')"><Info :size="13" /></button>
                    </span>
                    <div class="score-row__bar"><div class="score-row__fill" :style="{width: `${progressions.length ? trendingUp / progressions.length * 100 : 0}%`}"></div></div>
                    <span class="score-row__fraction">{{ trendingUp }}/{{ progressions.length }}</span>
                </div>
            </div>
        </PanelCard>

        <div class="exercises-header">
            <span class="exercises-title">Exercises</span>
            <div class="exercises-actions">
                <button class="action-btn" @click="expandAll">Expand all</button>
                <span class="actions-divider">|</span>
                <button class="action-btn" @click="collapseAll">Collapse all</button>
            </div>
        </div>

        <div class="grid">
            <Card v-for="progression in progressions" :key="progression.exerciseId" :class="{'card-collapsed': !expandedCards[progression.exerciseId]}">
                <template #title>
                    <div class="card-title" @click="toggleCard(progression.exerciseId)">
                        <div class="card-title-left">
                            <ChevronRight v-if="!expandedCards[progression.exerciseId]" :size="16" class="card-chevron" />
                            <ChevronDown v-else :size="16" class="card-chevron" />
                            <span>{{ progression.exerciseName }}</span>
                        </div>
                        <span class="pr-badge">PR {{ progression.allTimePr.label }}</span>
                    </div>
                </template>
                <template #content>
                    <div v-if="expandedCards[progression.exerciseId]">
                        <ExerciseCardStats :progression="progression" />
                        <div class="chart-heading eyebrow">Estimated 1RM Evolution</div>
                        <div class="chart-wrapper">
                            <Chart
                                type="line"
                                :data="chartData(progression)"
                                :options="chartOptions(progression.isBodyweight)"
                            />
                        </div>

                        <div class="footer">
                            <div class="last-trained">Last trained: {{ daysAgoLabel(progression.lastTrained) }}</div>
                            <button class="history-toggle" @click="toggleHistory(progression.exerciseId)">
                                <span>Training History</span>
                                <ChevronUp v-if="expandedHistory[progression.exerciseId]" :size="14" />
                                <ChevronDown v-else :size="14" />
                            </button>
                            <div v-if="expandedHistory[progression.exerciseId]" class="history">
                                <div class="history-header">
                                    <span>Date</span>
                                    <span>Sets</span>
                                </div>
                                <div
                                    v-for="dp in [...progression.dataPoints].reverse()"
                                    :key="dp.date"
                                    class="history-row"
                                >
                                    <span>{{ formatShortDate(dp.date) }}</span>
                                    <div class="history-sets">
                                        <div v-for="(set, i) in formatSets(dp.sets, progression.isBodyweight)" :key="i" class="history-set">
                                            <span>{{ set.text }}</span>
                                            <span v-if="set.badge" class="set-badge">×{{ set.badge }}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </template>
            </Card>
        </div>
    </div>
</template>

<style scoped lang="scss">
.strength-dashboard {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.variety-label {
    margin-bottom: 8px;
    border-top: 1px solid var(--glass-border-subtle);
    padding-top: 14px;
}

.grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 12px;
}

.chart-heading {
    margin-bottom: 0.5rem;
}

.chart-wrapper {
    position: relative;
    padding-bottom: 20px;
}

.chart-wrapper :deep(canvas) {
    max-width: 100% !important;
}

.last-trained {
    font-size: 0.75rem;
    color: var(--text-muted);
    margin: 10px 0 0.5rem;
}

.history-toggle {
    @include reset-button;
    @include eyebrow;
    display: flex;
    align-items: center;
    gap: 4px;
    width: 100%;
    color: var(--text-muted);
}

.history {
    margin-top: 0.5rem;
}

.history-header,
.history-row {
    display: grid;
    grid-template-columns: 2fr 3fr;
    gap: 0.25rem;
    padding: 4px 0;
    font-size: 0.75rem;
}

.history-header {
    color: var(--text-muted);
    border-bottom: 1px solid var(--glass-border-subtle);
    padding-bottom: 4px;
    margin-bottom: 2px;
}

.history-row + .history-row {
    border-top: 1px solid var(--glass-border-subtle);
}

.history-sets {
    display: flex;
    flex-direction: column;
    gap: 1px;
}

.history-set {
    display: flex;
    align-items: center;
    gap: 8px;
}

.set-badge {
    font-size: 0.65rem;
    font-weight: 600;
    color: var(--text-muted);
    background: var(--glass-bg);
    border-radius: 4px;
    padding: 1px 4px;
}

.progress-card__divider {
    border-top: 1px solid var(--glass-border-subtle);
    margin: 16px 0;
}

.trend-group {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    gap: 16px;
}

.trend-group__divider {
    width: 1px;
    height: 36px;
    background: var(--glass-border);
}

.trend-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
}

.trend-item__label {
    @include eyebrow;
    letter-spacing: 0.06em;
    display: flex;
    align-items: center;
    gap: 6px;
}

.trend-item__value {
    font-size: 1.4rem;
    font-weight: 700;
    color: var(--text);
    line-height: 1;
}

.trend-up {
    color: var(--success);
}

.trend-down {
    color: var(--danger);
}

.score-group {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.score-row {
    display: flex;
    align-items: center;
    gap: 10px;
}

.score-row__label {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.82rem;
    color: var(--text);
    min-width: 140px;
}

.score-row__bar {
    flex: 1;
    height: 5px;
    background: var(--glass-bg);
    border-radius: var(--radius-pill);
    overflow: hidden;
}

.score-row__fill {
    height: 100%;
    background: var(--accent);
    border-radius: var(--radius-pill);
    box-shadow: var(--accent-glow);
    transition: width 0.4s ease;
}

.score-row__fraction {
    font-size: 0.78rem;
    font-weight: 600;
    color: var(--text-muted);
    min-width: 32px;
    text-align: right;
}

.metric-info {
    @include reset-button;
    display: inline-flex;
    align-items: center;
    color: var(--text-faint);
    -webkit-tap-highlight-color: transparent;
}

.info-popover-text {
    margin: 0;
    font-size: 0.8rem;
    max-width: 220px;
    line-height: 1.4;
}

.exercises-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.exercises-title {
    @include eyebrow;
}

.exercises-actions {
    display: flex;
    align-items: center;
    gap: 8px;
}

.actions-divider {
    color: var(--text-faint);
    font-size: 0.7rem;
}

.action-btn {
    @include reset-button;
    font-size: 0.7rem;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: lowercase;
    color: var(--accent);
}

.card-title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    cursor: pointer;
    user-select: none;
}

.card-title-left {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 1rem;
}

.card-chevron {
    flex-shrink: 0;
    color: var(--text-muted);
}

:deep(.card-collapsed .p-card-body) {
    gap: 0 !important;
}

.pr-badge {
    font-size: 0.65rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--accent);
    background: var(--accent-tint);
    border: 1px solid var(--accent-border);
    border-radius: var(--radius-pill);
    padding: 2px 8px;
    white-space: nowrap;
}
</style>

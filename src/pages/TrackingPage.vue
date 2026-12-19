<script setup lang="ts">
import {computed, nextTick, onMounted, ref, watch} from 'vue';
import DayDetailDialog from '../components/DayDetailDialog.vue';
import FutureDayDialog from '../components/FutureDayDialog.vue';
import WorkoutTypeSelector from '../components/WorkoutTypeSelector.vue';
import CreateStrengthWorkoutDialog from '../components/CreateStrengthWorkoutDialog.vue';
import LogWalkDialog from '../components/LogWalkDialog.vue';
import LogRunDialog from '../components/LogRunDialog.vue';
import LogFootballDialog from '../components/LogFootballDialog.vue';
import {useUsersStore} from '../stores/users.store.ts';
import {WorkoutsApi} from '../supabase/workouts.api.ts';
import {WalksApi} from '../supabase/walks.api.ts';
import {RunsApi} from '../supabase/runs.api.ts';
import {OtherWorkoutsApi} from '../supabase/other-workouts.api.ts';
import {FutureWorkoutsApi} from '../supabase/future-workouts.api.ts';
import type {Workout} from '../model/workout.contract.ts';
import type {Walk} from '../model/walk.contract.ts';
import type {Run} from '../model/run.contract.ts';
import type {OtherWorkout} from '../model/other-workout.contract.ts';
import type {FutureWorkout} from '../model/future-workout.contract.ts';
import StickyBar from '../components/StickyBar.vue';
import YearSelector from '../components/YearSelector.vue';
import {SPORTS, stepsColor} from '../theme/sports.ts';
import {splitBackground, withAlpha} from '../utils/color.ts';
import LoadingSpinner from '../components/LoadingSpinner.vue';

const selectedFilters = ref(new Set<string>(['strength', 'running', 'football']));

const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const usersStore = useUsersStore();

const currentYear = new Date().getFullYear();
const selectedYear = ref(currentYear);

const workoutDates = ref<Map<string, Set<string>>>(new Map());
const walkDates = ref<Map<string, number>>(new Map());
const runDates = ref<Map<string, number>>(new Map());
const footballDates = ref<Set<string>>(new Set());
const futureWorkoutDates = ref<Map<string, Set<string>>>(new Map());

function toDateKey(year: number, month: number, day: number): string {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

async function fetchWorkoutDates(year: number) {
    if (!usersStore.activeUser) return;
    const [entries, walks, runs, footballs, futures] = await Promise.all([
        WorkoutsApi.getDates(usersStore.activeUser.id, year),
        WalksApi.getDates(usersStore.activeUser.id, year),
        RunsApi.getDates(usersStore.activeUser.id, year),
        OtherWorkoutsApi.getDates(usersStore.activeUser.id, year, 'FOOTBALL'),
        FutureWorkoutsApi.getDates(usersStore.activeUser.id, year)
    ]);
    const map = new Map<string, Set<string>>();
    for (const {date, type} of entries) {
        if (!map.has(date)) map.set(date, new Set());
        map.get(date)!.add(type);
    }
    workoutDates.value = map;
    walkDates.value = new Map(walks.map(w => [w.date, w.stepCount]));
    runDates.value = new Map(runs.map(r => [r.date, r.distance]));
    footballDates.value = new Set(footballs.map(f => f.date));

    const futureMap = new Map<string, Set<string>>();
    for (const {date, type} of futures) {
        if (!futureMap.has(date)) futureMap.set(date, new Set());
        futureMap.get(date)!.add(type);
    }
    futureWorkoutDates.value = futureMap;
}

function hasWorkout(month: number, dayNumber: number): boolean {
    const key = toDateKey(selectedYear.value, month, dayNumber);
    return (workoutDates.value.get(key)?.size ?? 0) > 0;
}

function walkSteps(month: number, dayNumber: number): number {
    return walkDates.value.get(toDateKey(selectedYear.value, month, dayNumber)) ?? 0;
}

function runDistance(month: number, dayNumber: number): number {
    return runDates.value.get(toDateKey(selectedYear.value, month, dayNumber)) ?? 0;
}

function hasFootball(month: number, dayNumber: number): boolean {
    return footballDates.value.has(toDateKey(selectedYear.value, month, dayNumber));
}

function futureTypes(month: number, dayNumber: number): Set<string> {
    return futureWorkoutDates.value.get(toDateKey(selectedYear.value, month, dayNumber)) ?? new Set();
}

function dayDate(month: number, dayNumber: number): Date {
    const date = new Date(selectedYear.value, month, dayNumber);
    date.setHours(0, 0, 0, 0);
    return date;
}

function today(): Date {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return date;
}

function isFutureDate(month: number, dayNumber: number): boolean {
    return dayDate(month, dayNumber).getTime() > today().getTime();
}

type DayCell = {dayNumber: number; month: number; isToday: boolean};

/** Colors of the sports (matching the active filters) done on a day; steps use an intensity fill. */
function doneColors(cell: DayCell): string[] {
    const filters = selectedFilters.value;
    if (filters.has('steps')) {
        const steps = walkSteps(cell.month, cell.dayNumber);
        return steps > 0 ? [stepsColor(steps)] : [];
    }
    const done = {
        strength: hasWorkout(cell.month, cell.dayNumber),
        running: runDistance(cell.month, cell.dayNumber) > 0,
        football: hasFootball(cell.month, cell.dayNumber),
        steps: false
    };
    return SPORTS.filter(s => filters.has(s.type) && done[s.type]).map(s => s.color);
}

/** Faded colors of the sports planned on a future day. */
function plannedColors(cell: DayCell): string[] {
    if (selectedFilters.value.has('steps') || !isFutureDate(cell.month, cell.dayNumber)) return [];
    const planned = futureTypes(cell.month, cell.dayNumber);
    return SPORTS.filter(s => s.futureType && selectedFilters.value.has(s.type) && planned.has(s.futureType)).map(s =>
        withAlpha(s.color, 0.2)
    );
}

function tileView(cell: DayCell) {
    const done = doneColors(cell);
    const colors = done.length ? done : plannedColors(cell);
    return {
        classes: {
            'tile--today': cell.isToday,
            'tile--filled': done.length > 0,
            'tile--planned': done.length === 0 && colors.length > 0
        },
        style: colors.length ? {background: splitBackground(colors)} : undefined
    };
}

const selectedDateTypes = computed<string[]>(() => {
    if (!selectedDate.value) return [];
    const key = toDateKey(
        selectedDate.value.getFullYear(),
        selectedDate.value.getMonth(),
        selectedDate.value.getDate()
    );
    const types = Array.from(workoutDates.value.get(key) ?? []);
    if ((runDates.value.get(key) ?? 0) > 0) types.push('running');
    if ((walkDates.value.get(key) ?? 0) > 0) types.push('steps');
    if (footballDates.value.has(key)) types.push('football');
    return types;
});

watch(selectedYear, year => fetchWorkoutDates(year));
watch(() => usersStore.activeUser?.id, () => fetchWorkoutDates(selectedYear.value));

function daysInYear(year: number): number {
    return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0 ? 366 : 365;
}

function jan1Offset(year: number): number {
    const day = new Date(year, 0, 1).getDay();
    return day === 0 ? 6 : day - 1;
}

const isInitialLoading = ref(true);

const selectedDate = ref<Date | null>(null);
const strengthWorkoutDate = ref<Date | null>(null);
const existingWorkout = ref<Workout | null>(null);
const walkDate = ref<Date | null>(null);
const existingWalk = ref<Walk | null>(null);
const runDate = ref<Date | null>(null);
const existingRun = ref<Run | null>(null);
const footballDate = ref<Date | null>(null);
const existingFootball = ref<OtherWorkout | null>(null);
const futureDate = ref<Date | null>(null);
const existingFuture = ref<FutureWorkout[]>([]);

async function openStrengthWorkout() {
    const date = selectedDate.value;
    selectedDate.value = null;
    if (!date || !usersStore.activeUser) return;
    existingWorkout.value = await WorkoutsApi.getByDate(usersStore.activeUser.id, date);
    strengthWorkoutDate.value = date;
}

async function openWalk() {
    const date = selectedDate.value;
    selectedDate.value = null;
    if (!date || !usersStore.activeUser) return;
    existingWalk.value = await WalksApi.getByDate(usersStore.activeUser.id, date);
    walkDate.value = date;
}

async function openRun() {
    const date = selectedDate.value;
    selectedDate.value = null;
    if (!date || !usersStore.activeUser) return;
    existingRun.value = await RunsApi.getByDate(usersStore.activeUser.id, date);
    runDate.value = date;
}

async function openFootball() {
    const date = selectedDate.value;
    selectedDate.value = null;
    if (!date || !usersStore.activeUser) return;
    existingFootball.value = await OtherWorkoutsApi.getByDate(usersStore.activeUser.id, date, 'FOOTBALL');
    footballDate.value = date;
}

async function openFutureDay(date: Date) {
    if (!usersStore.activeUser) return;
    existingFuture.value = await FutureWorkoutsApi.getByDate(usersStore.activeUser.id, date);
    futureDate.value = date;
}

function openDay(cell: {dayNumber: number; month: number; isToday: boolean} | null) {
    if (!cell) return;
    const date = new Date(selectedYear.value, cell.month, cell.dayNumber);
    if (isFutureDate(cell.month, cell.dayNumber)) {
        openFutureDay(date);
    } else {
        selectedDate.value = date;
    }
}

const scrollTargetEl = ref<HTMLElement | null>(null);

const scrollTargetIndex = computed(() => {
    const idx = weeks.value.findIndex(w => w.cells.some(c => c?.isToday));
    return idx === -1 ? 0 : Math.max(0, idx - 9);
});

onMounted(async () => {
    await nextTick();
    scrollTargetEl.value?.scrollIntoView();
    await fetchWorkoutDates(selectedYear.value);
    isInitialLoading.value = false;
});

const weeks = computed(() => {
    const year = selectedYear.value;
    const offset = jan1Offset(year);
    const totalDays = daysInYear(year);
    const totalCells = offset + totalDays;
    const rows = Math.ceil(totalCells / 7);

    const today = new Date();
    const cells: Array<{dayNumber: number; month: number; isToday: boolean} | null> = [
        ...Array(offset).fill(null),
        ...Array.from({length: totalDays}, (_, i) => {
            const date = new Date(year, 0, 1 + i);
            return {
                dayNumber: date.getDate(),
                month: date.getMonth(),
                isToday:
                    date.getFullYear() === today.getFullYear() &&
                    date.getMonth() === today.getMonth() &&
                    date.getDate() === today.getDate()
            };
        })
    ];

    while (cells.length < rows * 7) cells.push(null);

    return Array.from({length: rows}, (_, row) => {
        return {cells: cells.slice(row * 7, row * 7 + 7)};
    });
});
</script>

<template>
    <div class="tracking-page">
        <StickyBar>
            <WorkoutTypeSelector v-model="selectedFilters" :show-football="true" />
            <YearSelector v-model="selectedYear" />
            <div class="week-row">
                <span v-for="(label, i) in DAY_LABELS" :key="i" class="day-label">{{ label }}</span>
            </div>
        </StickyBar>

        <div class="weeks">
            <div
                v-for="(week, wi) in weeks"
                :key="wi"
                class="week-row"
                :ref="(el) => { if (wi === scrollTargetIndex) scrollTargetEl = el as HTMLElement }"
            >
                <template v-for="(cell, di) in week.cells" :key="di">
                    <div v-if="cell === null" class="tile tile--empty" />
                    <button
                        v-else
                        class="tile"
                        :class="tileView(cell).classes"
                        :style="tileView(cell).style"
                        @click="openDay(cell)"
                    >
                        <span>{{ cell.dayNumber }}</span>
                        <span v-if="cell.dayNumber === 1" class="tile-month">{{ MONTH_LABELS[cell.month] }}</span>
                    </button>
                </template>
            </div>
        </div>
    </div>

    <div v-if="isInitialLoading" class="loading-overlay">
        <LoadingSpinner />
    </div>

    <DayDetailDialog
        :date="selectedDate"
        :existing-types="selectedDateTypes"
        @close="selectedDate = null"
        @open-strength-workout="openStrengthWorkout"
        @open-run="openRun"
        @open-walk="openWalk"
        @open-football="openFootball"
    />
    <CreateStrengthWorkoutDialog
        :date="strengthWorkoutDate"
        :existing-workout="existingWorkout"
        @close="strengthWorkoutDate = null; existingWorkout = null"
        @saved="strengthWorkoutDate = null; existingWorkout = null; fetchWorkoutDates(selectedYear)"
    />
    <LogWalkDialog
        :date="walkDate"
        :existing-walk="existingWalk"
        @close="walkDate = null; existingWalk = null"
        @saved="walkDate = null; existingWalk = null; fetchWorkoutDates(selectedYear)"
    />
    <LogRunDialog
        :date="runDate"
        :existing-run="existingRun"
        @close="runDate = null; existingRun = null"
        @saved="runDate = null; existingRun = null; fetchWorkoutDates(selectedYear)"
    />
    <LogFootballDialog
        :date="footballDate"
        :existing-football="existingFootball"
        @close="footballDate = null; existingFootball = null"
        @saved="footballDate = null; existingFootball = null; fetchWorkoutDates(selectedYear)"
    />
    <FutureDayDialog
        :date="futureDate"
        :existing="existingFuture"
        @close="futureDate = null; existingFuture = []; fetchWorkoutDates(selectedYear)"
    />
</template>

<style scoped lang="scss">
.tracking-page {
    padding: 0 16px 16px;
    display: flex;
    flex-direction: column;
}

.week-row {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 4px;
}

.weeks {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding-top: 4px;
}

.day-label {
    @include eyebrow;
    letter-spacing: 0.04em;
    text-align: center;
}

// Day tile: rounded glass square, day number top-left, month name bottom-right on the 1st.
.tile {
    @include reset-button;
    @include glass(subtle);
    position: relative;
    aspect-ratio: 1;
    border-radius: var(--radius-sm);
    box-sizing: border-box;
    padding: 4px 5px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    align-items: flex-start;
    font-size: 0.6rem;
    font-weight: 500;
    line-height: 1;
    color: var(--text-faint);
    transition: transform 0.1s;

    &:active {
        transform: scale(0.94);
    }
}

.tile--empty {
    visibility: hidden;
}

.tile-month {
    align-self: flex-end;
    font-size: 0.62rem;
    font-weight: 800;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--accent);
}

.tile--planned {
    border-color: transparent;
}

.tile--filled {
    @include gloss;
    color: var(--on-fill);
    font-weight: 700;

    .tile-month {
        color: var(--on-fill);
    }
}

.tile--today {
    z-index: 1;
    color: var(--accent);
    font-weight: 700;
    @include today-ring;

    &.tile--filled {
        color: var(--on-fill);
    }
}

.loading-overlay {
    position: fixed;
    inset: 0;
    background: var(--scrim);
    backdrop-filter: blur(var(--glass-blur));
    -webkit-backdrop-filter: blur(var(--glass-blur));
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 100;
}
</style>

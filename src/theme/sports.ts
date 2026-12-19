import type {Component} from 'vue';
import {createLucideIcon, Dumbbell, Footprints} from 'lucide-vue-next';
import {SportShoe as SportShoeIconNode} from 'lucide';
import {sportColors} from './tokens.ts';
import {withAlpha} from '../utils/color.ts';

export const SportShoe = createLucideIcon('SportShoe', SportShoeIconNode as any);

/**
 * Football (soccer ball) in Lucide's stroke style; Lucide has none. Filled centre pentagon and five
 * rim pentagons clipped by the outline, joined by seams, so it reads as a football, not a wheel.
 */
const filled = {fill: 'currentColor', 'stroke-width': '1.5'};
export const Football = createLucideIcon('Football', [
    ['circle', {cx: '12', cy: '12', r: '10'}],
    ['path', {d: 'M12 8.4 15.42 10.89 14.12 14.91 9.88 14.91 8.58 10.89Z', ...filled}],
    ['path', {d: 'M12 5.5 9.05 3.36 9.38 2.35A10 10 0 0 1 14.62 2.35L14.95 3.36Z', ...filled}],
    ['path', {d: 'M18.18 9.99 19.31 6.53 20.37 6.53A10 10 0 0 1 21.99 11.51L21.13 12.13Z', ...filled}],
    ['path', {d: 'M15.82 17.26 19.46 17.26 19.79 18.27A10 10 0 0 1 15.55 21.35L14.69 20.72Z', ...filled}],
    ['path', {d: 'M8.18 17.26 9.31 20.72 8.45 21.35A10 10 0 0 1 4.21 18.27L4.54 17.26Z', ...filled}],
    ['path', {d: 'M5.82 9.99 2.87 12.13 2.01 11.51A10 10 0 0 1 3.63 6.53L4.69 6.53Z', ...filled}],
    ['path', {d: 'M12 8.4V5.5M15.42 10.89l2.76-.9M14.12 14.91l1.7 2.35M9.88 14.91l-1.7 2.35M8.58 10.89l-2.76-.9'}]
] as any);

export type SportType = keyof typeof sportColors;

export interface Sport {
    type: SportType;
    label: string;
    icon: Component;
    color: string;
    /** Value used by the `future_workouts.type` column; absent when it can't be planned. */
    futureType?: 'STRENGTH' | 'RUNNING' | 'FOOTBALL';
}

export const SPORTS: Sport[] = [
    {type: 'strength', label: 'Strength', icon: Dumbbell, color: sportColors.strength, futureType: 'STRENGTH'},
    {type: 'running', label: 'Run', icon: SportShoe, color: sportColors.running, futureType: 'RUNNING'},
    {type: 'football', label: 'Football', icon: Football, color: sportColors.football, futureType: 'FOOTBALL'},
    {type: 'steps', label: 'Steps', icon: Footprints, color: sportColors.steps}
];

export const SPORT_BY_TYPE = Object.fromEntries(SPORTS.map(s => [s.type, s])) as Record<SportType, Sport>;

export const PLANNABLE_SPORTS = SPORTS.filter(s => s.futureType);

export const STEPS_GOAL = 10000;

/** Steps fill: opacity grows with the step count up to the daily goal. */
export function stepsColor(steps: number): string {
    return withAlpha(sportColors.steps, Math.min(steps / STEPS_GOAL, 1));
}

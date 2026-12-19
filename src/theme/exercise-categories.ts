import type {ExerciseCategory} from '../model/exercise.contract.ts';
import {categoryColors} from './tokens.ts';

export const CATEGORY_LABEL: Record<ExerciseCategory, string> = {
    push: 'Arms: Push',
    pull: 'Arms: Pull',
    legs: 'Legs',
    core: 'Core'
};

export const CATEGORY_COLOR: Record<ExerciseCategory, string> = {
    push: categoryColors.push,
    pull: categoryColors.pull,
    legs: categoryColors.legs,
    core: categoryColors.core
};

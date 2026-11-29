import { EXERCISES_A } from './exercisesA';
import { EXERCISES_B } from './exercisesB';
import { EXERCISES_C } from './exercisesC';
import { Exercise } from './exTypes';

export const EXERCISES: Exercise[] = [...EXERCISES_A, ...EXERCISES_B, ...EXERCISES_C];
export const byId = (id: string) => EXERCISES.find((e) => e.id === id);
export const byName = (name: string) => EXERCISES.find((e) => e.name === name);

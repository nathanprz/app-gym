import { Anim } from './rig2';

export type Group =
  | 'pecho'
  | 'espalda'
  | 'hombros'
  | 'biceps'
  | 'triceps'
  | 'cuadriceps'
  | 'isquios'
  | 'gluteos'
  | 'gemelos'
  | 'abdomen';

export const GROUP_NAMES: Record<Group, string> = {
  pecho: 'Pecho',
  espalda: 'Espalda',
  hombros: 'Hombros',
  biceps: 'Bíceps',
  triceps: 'Tríceps',
  cuadriceps: 'Cuádriceps',
  isquios: 'Isquiotibiales',
  gluteos: 'Glúteos',
  gemelos: 'Gemelos',
  abdomen: 'Abdomen',
};

export type Exercise = {
  id: string;
  name: string;
  group: Group;
  primary: string[];
  secondary: string[];
  /** Equipo necesario (todo). Vacío = peso corporal. */
  equip: string[];
  compound: boolean;
  /** Menor = se prefiere primero al armar rutinas. */
  p: number;
  level: 'principiante' | 'intermedio' | 'avanzado';
  steps: string[];
  cues: string[];
  mistakes: string[];
  safety: string[];
  optimize: string[];
  tempo: string;
  anim: Anim;
  /** Grupos a resaltar además del principal (p. ej. tríceps en un press). */
  hl?: Group[];
  /** Tipo de movimiento (para la explicación sencilla). */
  pat?: string;
};


/** Ejercicio sin animación (la animación se asigna en exercises.ts). */
export type ExerciseData = Omit<Exercise, 'anim'>;

import { Anim, Prop } from './rig';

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
};

// Props reutilizables (coordenadas del lienzo 200x200, suelo en y=170)
export const bench = (y = 144): Prop[] => [
  { k: 'l', x1: 10, y1: y, x2: 125, y2: y, w: 7 },
  { k: 'l', x1: 25, y1: y, x2: 25, y2: 170, w: 3 },
  { k: 'l', x1: 110, y1: y, x2: 110, y2: 170, w: 3 },
];
export const seat = (x: number, y: number): Prop[] => [
  { k: 'l', x1: x - 28, y1: y + 7, x2: x + 18, y2: y + 7, w: 7 },
  { k: 'l', x1: x - 6, y1: y + 7, x2: x - 6, y2: 170, w: 3 },
];
export const backrest = (x: number, y: number, ang = 0): Prop[] => [
  { k: 'l', x1: x - 8 - ang * 0.5, y1: y + 4, x2: x - 14 - ang, y2: y - 66, w: 6 },
];

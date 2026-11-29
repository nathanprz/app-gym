import { EXERCISES } from './exercises';
import { Exercise, Group } from './exTypes';
import { Goal, Level, Routine, RoutineExercise, Settings, uid } from './store';

type DayPlan = { name: string; groups: Group[] };

const PUSH: Group[] = ['pecho', 'hombros', 'triceps'];
const PULL: Group[] = ['espalda', 'biceps', 'abdomen'];
const LEGS: Group[] = ['cuadriceps', 'isquios', 'gluteos', 'gemelos'];
const UPPER: Group[] = ['pecho', 'espalda', 'hombros', 'biceps', 'triceps'];
const LOWER: Group[] = ['cuadriceps', 'isquios', 'gluteos', 'gemelos', 'abdomen'];
const FULL: Group[] = ['cuadriceps', 'pecho', 'espalda', 'isquios', 'hombros', 'abdomen'];

export function splitFor(days: number): DayPlan[] {
  switch (days) {
    case 2:
      return [{ name: 'Cuerpo completo A', groups: FULL }, { name: 'Cuerpo completo B', groups: [...FULL, 'biceps', 'triceps'] }];
    case 3:
      return [
        { name: 'Cuerpo completo A', groups: ['cuadriceps', 'pecho', 'espalda', 'abdomen', 'biceps'] },
        { name: 'Cuerpo completo B', groups: ['isquios', 'gluteos', 'hombros', 'espalda', 'triceps'] },
        { name: 'Cuerpo completo C', groups: ['cuadriceps', 'pecho', 'espalda', 'gemelos', 'hombros'] },
      ];
    case 4:
      return [
        { name: 'Torso A', groups: UPPER },
        { name: 'Pierna A', groups: LOWER },
        { name: 'Torso B', groups: UPPER },
        { name: 'Pierna B', groups: LOWER },
      ];
    case 5:
      return [
        { name: 'Empuje', groups: PUSH },
        { name: 'Tirón', groups: PULL },
        { name: 'Pierna', groups: LEGS },
        { name: 'Torso', groups: UPPER },
        { name: 'Pierna y core', groups: LOWER },
      ];
    default:
      return [
        { name: 'Empuje A', groups: PUSH },
        { name: 'Tirón A', groups: PULL },
        { name: 'Pierna A', groups: LEGS },
        { name: 'Empuje B', groups: PUSH },
        { name: 'Tirón B', groups: PULL },
        { name: 'Pierna B', groups: LEGS },
      ];
  }
}

/** Series semanales objetivo por grupo muscular grande. Evidencia: ≥10 series/sem favorece la hipertrofia, con rendimientos decrecientes pasadas ~20. */
const WEEKLY: Record<Level, number> = { principiante: 10, intermedio: 14, avanzado: 16 };
const SMALL: Group[] = ['biceps', 'triceps', 'gemelos', 'abdomen', 'hombros'];

function repsFor(goal: Goal, ex: Exercise, isMain: boolean): { reps: string; rest: number } {
  if (goal === 'fuerza') return ex.compound ? (isMain ? { reps: '3-6', rest: 180 } : { reps: '5-8', rest: 150 }) : { reps: '8-12', rest: 90 };
  if (goal === 'general') return ex.compound ? { reps: '8-12', rest: 120 } : { reps: '10-15', rest: 75 };
  return ex.compound ? { reps: '6-10', rest: 150 } : { reps: '10-15', rest: 90 };
}

export function buildPlan(set: Settings): { routines: Routine[]; notes: string[] } {
  const available = EXERCISES.filter((e) => e.equip.every((q) => set.equipment.includes(q)));
  const days = splitFor(set.days);
  const freq: Partial<Record<Group, number>> = {};
  days.forEach((d) => d.groups.forEach((g) => (freq[g] = (freq[g] ?? 0) + 1)));

  const used: Partial<Record<Group, number>> = {};
  const missing = new Set<Group>();
  const notes: string[] = [];

  const routines = days.map((d) => {
    const exs: RoutineExercise[] = [];
    // Primero los grandes grupos (compuestos), luego los pequeños
    const ordered = [...d.groups].sort((a, b) => Number(SMALL.includes(a)) - Number(SMALL.includes(b)));
    for (const g of ordered) {
      const cands = available.filter((e) => e.group === g).sort((a, b) => a.p - b.p);
      if (!cands.length) {
        missing.add(g);
        continue;
      }
      let weekly = WEEKLY[set.level] * (SMALL.includes(g) ? 0.75 : 1);
      if (set.goal === 'fuerza') weekly *= 0.85;
      const perSession = Math.max(2, Math.round(weekly / (freq[g] ?? 1)));
      const isSmall = SMALL.includes(g);
      const nEx = !isSmall && perSession >= 6 && cands.length > 1 ? 2 : 1;
      const sets = Math.min(4, Math.max(2, Math.ceil(perSession / nEx)));
      const turn = used[g] ?? 0;
      used[g] = turn + 1;
      const first = cands[turn % cands.length];
      const picks = [first];
      if (nEx === 2) {
        // El segundo ejercicio complementa: preferimos uno de distinto tipo (compuesto/aislamiento)
        const rest = cands.filter((c) => c.id !== first.id);
        picks.push(rest.find((c) => c.compound !== first.compound) ?? rest[turn % rest.length]);
      }
      for (const ex of picks) {
        if (exs.some((x) => x.exId === ex.id)) continue;
        const { reps, rest } = repsFor(set.goal, ex, exs.length === 0 && ex.compound);
        exs.push({ name: ex.name, sets, reps, rest, exId: ex.id });
      }
    }
    return { id: uid(), name: `${d.name}`, exercises: exs };
  });

  const weeklySets = WEEKLY[set.level];
  notes.push(`Objetivo: ~${weeklySets} series semanales por grupo grande (rango con respaldo: 10–20).`);
  notes.push(`Cada músculo grande se entrena ${set.days >= 4 ? 'unas 2 veces' : set.days === 3 ? '2–3 veces' : '2 veces'} por semana.`);
  notes.push('Termina cada serie con 1–3 repeticiones en reserva (RIR), y sube el peso cuando llegues al tope del rango en todas las series.');
  if (set.equipment.some((e) => ['treadmill', 'bike', 'elliptical', 'rower', 'stairs'].includes(e)))
    notes.push('Cardio: 2–3 sesiones de 20–40 min a ritmo moderado (puedes hablar con frases cortas) apoyan la salud cardiovascular sin comprometer la fuerza.');
  if (missing.size)
    notes.push(`Sin equipo para: ${[...missing].join(', ')}. Marca más equipo en "Mi gym" para incluirlos.`);
  return { routines, notes };
}

export const GOAL_LABEL: Record<Goal, string> = {
  hipertrofia: 'Ganar músculo',
  fuerza: 'Ganar fuerza',
  general: 'Salud y forma general',
};

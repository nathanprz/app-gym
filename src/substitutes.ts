import { EXERCISES } from './exercises';
import { Exercise } from './exTypes';

/** Alternativas a un ejercicio con el equipo disponible (misma zona, parecido en tipo y movimiento). */
export function alternativesFor(ex: Exercise, equipment: string[]): { list: Exercise[]; relaxed: boolean } {
  const score = (e: Exercise) => (e.compound === ex.compound ? 3 : 0) + (e.pat && e.pat === ex.pat ? 2 : 0) + (e.level === ex.level ? 1 : 0) - e.p * 0.05;
  const same = EXERCISES.filter((e) => e.id !== ex.id && e.group === ex.group);
  const ok = same.filter((e) => e.equip.every((q) => equipment.includes(q))).sort((a, b) => score(b) - score(a));
  if (ok.length) return { list: ok.slice(0, 10), relaxed: false };
  return { list: same.sort((a, b) => score(b) - score(a)).slice(0, 10), relaxed: true };
}

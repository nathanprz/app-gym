import { byId } from './exercises';
import { Routine, RoutineExercise, uid } from './store';

const PREFIX = 'FORJA:';

/** Convierte una rutina en un texto corto que se puede compartir por cualquier chat. */
export function encodeRoutine(r: Routine): string {
  const payload = { n: r.name, e: r.exercises.map((x) => [x.name, x.sets, x.reps ?? '', x.rest ?? 0, x.exId ?? '']) };
  return PREFIX + encodeURIComponent(JSON.stringify(payload));
}

export function shareMessage(r: Routine): string {
  return `Mi rutina «${r.name}» en Forja (${r.exercises.length} ejercicios). Para usarla: abre Forja → Rutinas → Importar, y pega todo este mensaje.\n\n${encodeRoutine(r)}`;
}

/** Lee un código compartido (o un mensaje que lo contenga). Devuelve null si no es válido. */
export function decodeRoutine(text: string): Routine | null {
  try {
    const m = text.match(/FORJA:[^\s]+/);
    if (!m) return null;
    const d = JSON.parse(decodeURIComponent(m[0].slice(PREFIX.length)));
    if (!d || typeof d.n !== 'string' || !Array.isArray(d.e) || d.e.length === 0 || d.e.length > 40) return null;
    const exercises: RoutineExercise[] = [];
    for (const row of d.e) {
      if (!Array.isArray(row) || typeof row[0] !== 'string' || !row[0].trim()) return null;
      const sets = Math.min(12, Math.max(1, Math.round(Number(row[1]) || 3)));
      const reps = typeof row[2] === 'string' && /^\d{1,2}(-\d{1,2})?$/.test(row[2]) ? row[2] : undefined;
      const rest = Number(row[3]) > 0 && Number(row[3]) <= 600 ? Number(row[3]) : undefined;
      const exId = typeof row[4] === 'string' && byId(row[4]) ? row[4] : undefined;
      exercises.push({ name: row[0].trim().slice(0, 80), sets, ...(reps ? { reps } : {}), ...(rest ? { rest } : {}), ...(exId ? { exId } : {}) });
    }
    return { id: uid(), name: d.n.trim().slice(0, 60) || 'Rutina compartida', exercises };
  } catch {
    return null;
  }
}

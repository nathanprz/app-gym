import AsyncStorage from '@react-native-async-storage/async-storage';

export type RoutineExercise = { name: string; sets: number; reps?: string; rest?: number; exId?: string };
export type Routine = { id: string; name: string; exercises: RoutineExercise[] };
export type SetLog = { reps: number; weight: number; rir?: number };
export type EntryLog = { name: string; sets: SetLog[] };
export type WorkoutLog = {
  id: string;
  date: string; // ISO
  routineName: string;
  durationSec: number;
  entries: EntryLog[];
};

const K_ROUTINES = 'routines.v1';
const K_LOGS = 'logs.v1';

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

async function load<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const DEFAULT_ROUTINES: Routine[] = [
  {
    id: 'demo-push',
    name: 'Empuje (pecho, hombro, tríceps)',
    exercises: [
      { name: 'Press banca', sets: 4 },
      { name: 'Press militar', sets: 3 },
      { name: 'Fondos', sets: 3 },
    ],
  },
  {
    id: 'demo-pull',
    name: 'Tirón (espalda, bíceps)',
    exercises: [
      { name: 'Dominadas', sets: 4 },
      { name: 'Remo con barra', sets: 3 },
      { name: 'Curl de bíceps', sets: 3 },
    ],
  },
  {
    id: 'demo-leg',
    name: 'Pierna',
    exercises: [
      { name: 'Sentadilla', sets: 4 },
      { name: 'Peso muerto rumano', sets: 3 },
      { name: 'Prensa', sets: 3 },
    ],
  },
];

export const loadRoutines = () => load<Routine[]>(K_ROUTINES, DEFAULT_ROUTINES);
export const saveRoutines = (r: Routine[]) => AsyncStorage.setItem(K_ROUTINES, JSON.stringify(r));
export const loadLogs = () => load<WorkoutLog[]>(K_LOGS, []);
export const saveLogs = (l: WorkoutLog[]) => AsyncStorage.setItem(K_LOGS, JSON.stringify(l));

/** Fórmula de Epley para estimar el 1RM. */
export const est1RM = (s: SetLog) => (s.reps <= 1 ? s.weight : s.weight * (1 + s.reps / 30));

export type ExerciseStats = {
  name: string;
  maxWeight: number;
  best1RM: number;
  sessions: { date: string; top: number }[];
};

export function statsByExercise(logs: WorkoutLog[]): ExerciseStats[] {
  const map = new Map<string, ExerciseStats>();
  for (const log of [...logs].sort((a, b) => a.date.localeCompare(b.date))) {
    for (const e of log.entries) {
      if (!e.sets.length) continue;
      const s = map.get(e.name) ?? { name: e.name, maxWeight: 0, best1RM: 0, sessions: [] };
      const top = Math.max(...e.sets.map((x) => x.weight));
      s.maxWeight = Math.max(s.maxWeight, top);
      s.best1RM = Math.max(s.best1RM, ...e.sets.map(est1RM));
      s.sessions.push({ date: log.date, top });
      map.set(e.name, s);
    }
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export type Goal = 'hipertrofia' | 'fuerza' | 'general';
export type Level = 'principiante' | 'intermedio' | 'avanzado';
export type Settings = {
  equipment: string[];
  days: number;
  goal: Goal;
  level: Level;
  weekdays?: number[]; // 0=domingo … 6=sábado
  time?: string;
  place?: string;
  ifThen?: string;
};
export const DEFAULT_SETTINGS: Settings = { equipment: [], days: 3, goal: 'hipertrofia', level: 'principiante' };
const K_SETTINGS = 'settings.v1';
export const loadSettings = () => load<Settings>(K_SETTINGS, DEFAULT_SETTINGS);
export const saveSettings = (x: Settings) => AsyncStorage.setItem(K_SETTINGS, JSON.stringify(x));

/** Doble progresión + autorregulación por RIR. */
export function progressionHint(name: string, repsRange: string | undefined, logs: WorkoutLog[]): string | null {
  const parts = (repsRange ?? '').split('-').map(Number);
  const top = parts[parts.length - 1];
  const low = parts[0];
  if (!top) return null;
  const last = [...logs].sort((a, b) => b.date.localeCompare(a.date)).flatMap((l) => l.entries).find((e) => e.name === name);
  if (!last || !last.sets.length) return null;
  const w = Math.max(...last.sets.map((x) => x.weight));
  const rirs = last.sets.filter((x) => x.rir !== undefined).map((x) => x.rir as number);
  if (rirs.length && rirs.every((r) => r >= 3) && last.sets.every((x) => x.reps >= low))
    return `Te sobró mucho (RIR ${Math.min(...rirs)}+): prueba ~${Math.round((w * 1.05) * 2) / 2} kg`;
  if (rirs.length && rirs.some((r) => r === 0) && last.sets.some((x) => x.reps < low))
    return `Llegaste al límite por debajo de ${low} reps: baja ~5 % (${Math.round((w * 0.95) * 2) / 2} kg) y busca ${low}–${top}`;
  if (last.sets.every((x) => x.reps >= top)) return `Llegaste a ${top} reps en todas las series: sube a ~${Math.round((w + 2.5) * 2) / 2} kg`;
  return `Última vez: ${last.sets.map((x) => `${x.weight}×${x.reps}`).join(', ')}. Intenta superar una repetición.`;
}

export type Habit = { date: string; sleep?: number; protein?: number }; // date = AAAA-MM-DD
const K_HABITS = 'habits.v1';
export const loadHabits = () => load<Habit[]>(K_HABITS, []);
export const saveHabits = (h: Habit[]) => AsyncStorage.setItem(K_HABITS, JSON.stringify(h));
export type BodyEntry = { id: string; date: string; weight: number; waist?: number };
const K_BODY = 'body.v1';
export const loadBody = () => load<BodyEntry[]>(K_BODY, []);
export const saveBody = (b: BodyEntry[]) => AsyncStorage.setItem(K_BODY, JSON.stringify(b));

export async function exportAll(): Promise<string> {
  return JSON.stringify({
    v: 1,
    routines: await loadRoutines(),
    logs: await loadLogs(),
    settings: await loadSettings(),
    body: await loadBody(),
    habits: await loadHabits(),
  });
}

/** Valida y guarda una copia de seguridad. Lanza error si el texto no es válido. */
export async function importAll(text: string): Promise<void> {
  const d = JSON.parse(text);
  if (!d || d.v !== 1 || !Array.isArray(d.routines) || !Array.isArray(d.logs)) throw new Error('Copia no válida');
  await saveRoutines(d.routines);
  await saveLogs(d.logs);
  if (d.settings) await saveSettings(d.settings);
  if (Array.isArray(d.body)) await saveBody(d.body);
  if (Array.isArray(d.habits)) await saveHabits(d.habits);
}

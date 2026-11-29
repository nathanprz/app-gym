import { exerciseGroup } from './groupOf';
import { Settings, WorkoutLog, est1RM } from './store';
import { Group } from './exTypes';

const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25];

/** Discos por lado para una barra de `bar` kg. Devuelve el peso conseguido y lo que sobra. */
export function platesPerSide(target: number, bar = 20): { plates: number[]; achieved: number } {
  let rest = Math.max(0, (target - bar) / 2);
  const plates: number[] = [];
  for (const p of PLATES) {
    while (rest + 1e-9 >= p) {
      plates.push(p);
      rest -= p;
    }
  }
  return { plates, achieved: bar + 2 * plates.reduce((a, b) => a + b, 0) };
}

/** Series de calentamiento según el peso de trabajo (redondeadas a 2,5 kg). */
export function warmupSets(work: number, bar = 20): { weight: number; reps: number }[] {
  if (work < bar + 10) return [];
  const r = (x: number) => Math.max(bar, Math.round(x / 2.5) * 2.5);
  return [
    { weight: r(work * 0.5), reps: 8 },
    { weight: r(work * 0.7), reps: 5 },
    { weight: r(work * 0.85), reps: 3 },
  ];
}

/** Series efectivas por grupo muscular en los últimos `days` días. */
export function weeklyVolume(logs: WorkoutLog[], days = 7): Partial<Record<Group, number>> {
  const since = Date.now() - days * 86400000;
  const out: Partial<Record<Group, number>> = {};
  for (const l of logs) {
    if (new Date(l.date).getTime() < since) continue;
    for (const e of l.entries) {
      const g = exerciseGroup(e.name);
      if (g) out[g] = (out[g] ?? 0) + e.sets.length;
    }
  }
  return out;
}

/** Semanas consecutivas (terminando esta o la anterior) con al menos un entreno. */
export function weekStreak(logs: WorkoutLog[]): number {
  const weekOf = (d: Date) => Math.floor((d.getTime() - new Date(2024, 0, 1).getTime()) / (7 * 86400000));
  const weeks = new Set(logs.map((l) => weekOf(new Date(l.date))));
  let w = weekOf(new Date());
  if (!weeks.has(w)) w -= 1;
  let n = 0;
  while (weeks.has(w)) {
    n++;
    w--;
  }
  return n;
}

export type Backup = { v: 1; routines: unknown; logs: WorkoutLog[]; settings: Settings; body: unknown };

/** Número de entrenos en los últimos `days` días. */
export const workoutsInDays = (logs: WorkoutLog[], days: number) =>
  logs.filter((l) => new Date(l.date).getTime() >= Date.now() - days * 86400000).length;

export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const DAY_NAMES = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

/** Entrenos desde el lunes de esta semana. */
export function workoutsThisWeek(logs: WorkoutLog[]): number {
  const now = new Date();
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
  return logs.filter((l) => new Date(l.date).getTime() >= monday.getTime()).length;
}

/** Próximo día de entreno planificado. `today` es true si hoy toca. */
export function nextPlanned(weekdays: number[] | undefined): { name: string; today: boolean } | null {
  if (!weekdays?.length) return null;
  const now = new Date().getDay();
  if (weekdays.includes(now)) return { name: DAY_NAMES[now], today: true };
  for (let i = 1; i <= 7; i++) {
    const d = (now + i) % 7;
    if (weekdays.includes(d)) return { name: i === 1 ? 'mañana' : DAY_NAMES[d], today: false };
  }
  return null;
}

export const volumeKg = (l: WorkoutLog) => l.entries.reduce((a, e) => a + e.sets.reduce((b, x) => b + x.weight * x.reps, 0), 0);

export type PR = { name: string; kind: 'peso' | '1RM'; value: number };

/** Récords batidos por `log` respecto a todo el historial anterior. */
export function detectPRs(log: WorkoutLog, before: WorkoutLog[]): PR[] {
  const out: PR[] = [];
  for (const e of log.entries) {
    const hist = before.flatMap((l) => l.entries).filter((x) => x.name === e.name).flatMap((x) => x.sets);
    if (!hist.length) continue; // primera vez: no es un récord, es el punto de partida
    const w = Math.max(...e.sets.map((x) => x.weight));
    const r = Math.max(...e.sets.map(est1RM));
    if (w > Math.max(...hist.map((x) => x.weight))) out.push({ name: e.name, kind: 'peso', value: w });
    else if (r > Math.max(...hist.map(est1RM)) + 0.5) out.push({ name: e.name, kind: '1RM', value: Math.round(r) });
  }
  return out;
}

/** Cambio medio del 1RM estimado entre tu primera y tu última sesión de cada ejercicio (mín. 14 días de diferencia). */
export function progressIndex(logs: WorkoutLog[]): { pct: number; n: number } | null {
  const per = new Map<string, { date: string; best: number }[]>();
  for (const l of [...logs].sort((a, b) => a.date.localeCompare(b.date)))
    for (const e of l.entries) {
      if (!e.sets.length) continue;
      const arr = per.get(e.name) ?? [];
      arr.push({ date: l.date, best: Math.max(...e.sets.map(est1RM)) });
      per.set(e.name, arr);
    }
  const pcts: number[] = [];
  for (const arr of per.values()) {
    if (arr.length < 2) continue;
    const a = arr[0];
    const b = arr[arr.length - 1];
    if (new Date(b.date).getTime() - new Date(a.date).getTime() < 14 * 86400000 || a.best <= 0) continue;
    pcts.push(((b.best - a.best) / a.best) * 100);
  }
  if (!pcts.length) return null;
  return { pct: pcts.reduce((x, y) => x + y, 0) / pcts.length, n: pcts.length };
}

/** Clave AAAA-MM-DD de hace `n` días. */
export const daysAgoKey = (n: number) => dayKey(new Date(Date.now() - n * 86400000));

/** Cuadrícula del mes: semanas (lunes a domingo) con el día y si entrenaste. */
export function monthGrid(logs: WorkoutLog[], offset = 0): { label: string; weeks: { d: number | null; trained: boolean; today: boolean }[][] } {
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const trained = new Set(logs.map((l) => dayKey(new Date(l.date))));
  const lead = (first.getDay() + 6) % 7;
  const cells: { d: number | null; trained: boolean; today: boolean }[] = Array.from({ length: lead }, () => ({ d: null, trained: false, today: false }));
  for (let d = 1; d <= days; d++) {
    const dt = new Date(first.getFullYear(), first.getMonth(), d);
    cells.push({ d, trained: trained.has(dayKey(dt)), today: dayKey(dt) === dayKey(now) });
  }
  while (cells.length % 7) cells.push({ d: null, trained: false, today: false });
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
  const label = first.toLocaleDateString('es', { month: 'long', year: 'numeric' });
  return { label: label[0].toUpperCase() + label.slice(1), weeks };
}

/** Entrenos, series y kilos movidos en un mes (offset 0 = este mes, -1 = el anterior). */
export function monthStats(logs: WorkoutLog[], offset = 0): { sessions: number; sets: number; volume: number } {
  const now = new Date();
  const m = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const inMonth = logs.filter((l) => {
    const d = new Date(l.date);
    return d.getFullYear() === m.getFullYear() && d.getMonth() === m.getMonth();
  });
  return {
    sessions: inMonth.length,
    sets: inMonth.reduce((a, l) => a + l.entries.reduce((b, e) => b + e.sets.length, 0), 0),
    volume: inMonth.reduce((a, l) => a + volumeKg(l), 0),
  };
}

/** Mejor serie (por 1RM estimado) de cada ejercicio. */
export function personalRecords(logs: WorkoutLog[]): { name: string; weight: number; reps: number; rm: number; date: string }[] {
  const best = new Map<string, { name: string; weight: number; reps: number; rm: number; date: string }>();
  for (const l of logs)
    for (const e of l.entries)
      for (const s of e.sets) {
        const rm = est1RM(s);
        const cur = best.get(e.name);
        if (!cur || rm > cur.rm) best.set(e.name, { name: e.name, weight: s.weight, reps: s.reps, rm, date: l.date });
      }
  return [...best.values()].sort((a, b) => b.rm - a.rm);
}

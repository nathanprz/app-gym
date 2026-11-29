import { byName } from './exercises';
import { BodyEntry, WorkoutLog, est1RM } from './store';

export type Status = 'nuevo' | 'subiendo' | 'estancado' | 'bajando';
export type Lift = {
  name: string;
  sessions: { date: string; top: number; best1RM: number; sets: number }[];
  firstTop: number;
  lastTop: number;
  deltaKg: number;
  deltaPct: number;
  best1RM: number;
  status: Status;
  advice: string;
  nextKg: number | null;
};

const r25 = (x: number) => Math.round(x / 2.5) * 2.5;

/** Evolución de peso por ejercicio y consejo según las últimas sesiones. */
export function liftTrends(logs: WorkoutLog[]): Lift[] {
  const per = new Map<string, Lift['sessions']>();
  for (const l of [...logs].sort((a, b) => a.date.localeCompare(b.date)))
    for (const e of l.entries) {
      if (!e.sets.length) continue;
      const arr = per.get(e.name) ?? [];
      arr.push({ date: l.date, top: Math.max(...e.sets.map((x) => x.weight)), best1RM: Math.max(...e.sets.map(est1RM)), sets: e.sets.length });
      per.set(e.name, arr);
    }
  const out: Lift[] = [];
  for (const [name, sessions] of per) {
    const first = sessions[0];
    const last = sessions[sessions.length - 1];
    const best1RM = Math.max(...sessions.map((x) => x.best1RM));
    const deltaKg = last.top - first.top;
    const deltaPct = first.top > 0 ? (deltaKg / first.top) * 100 : 0;
    let status: Status = 'nuevo';
    let advice = 'Haz este ejercicio un par de veces más y aquí te diré cómo vas y qué te conviene.';
    let nextKg: number | null = null;
    if (sessions.length >= 2) {
      const prevBest = Math.max(...sessions.slice(0, -1).map((x) => x.best1RM));
      const lastThree = sessions.slice(-3);
      const stalled = lastThree.length === 3 && lastThree.every((x) => x.best1RM <= lastThree[0].best1RM * 1.01);
      if (last.best1RM < prevBest * 0.93) {
        status = 'bajando';
        advice = 'Tu fuerza bajó respecto a tu mejor marca. Puede ser cansancio o poco sueño: descansa un día más o baja un 10 % el peso esta semana y vuelve a subir.';
        nextKg = r25(last.top * 0.9);
      } else if (stalled) {
        status = 'estancado';
        advice = 'Llevas 3 sesiones sin mejorar. Prueba: dormir 7 h o más, comer suficiente proteína, y una semana más ligera (baja ~10 % el peso). Si sigue igual, cambia de variante o de rango de repeticiones.';
        nextKg = r25(last.top * 0.9);
      } else {
        status = 'subiendo';
        advice = 'Vas bien. Cuando llegues al tope de repeticiones en todas las series, sube unos 2,5 kg (o un 5 % en ejercicios de pierna).';
        nextKg = r25(last.top + 2.5);
      }
    }
    out.push({ name, sessions, firstTop: first.top, lastTop: last.top, deltaKg, deltaPct, best1RM, status, advice, nextKg });
  }
  return out.sort((a, b) => b.sessions.length - a.sessions.length || a.name.localeCompare(b.name));
}

export type RestStats = {
  overall: number | null;
  compound: number | null;
  isolation: number | null;
  samples: number;
  message: string;
};

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

/** Descanso medio real entre series (medido por la app), por tipo de ejercicio. */
export function restStats(logs: WorkoutLog[]): RestStats {
  const all: number[] = [];
  const comp: number[] = [];
  const iso: number[] = [];
  for (const l of logs)
    for (const e of l.entries)
      for (const s of e.sets) {
        if (s.restSec === undefined || s.restSec < 10) continue;
        all.push(s.restSec);
        const c = byName(e.name)?.compound;
        if (c === true) comp.push(s.restSec);
        else if (c === false) iso.push(s.restSec);
      }
  const a = avg(all);
  const c = avg(comp);
  const i = avg(iso);
  let message = 'Aún no tengo datos: la app mide tu descanso entre una serie y la siguiente cuando las marcas con ✓.';
  if (c !== null) {
    if (c < 75) message = 'En ejercicios compuestos descansas poco. Con 2–3 minutos entre series pesadas sueles poder hacer más repeticiones de calidad.';
    else if (c > 240) message = 'Descansas bastante en los compuestos. Si el entreno se te hace largo, prueba con 2–3 minutos.';
    else message = 'Tu descanso en ejercicios compuestos está en un buen rango (alrededor de 2–3 minutos).';
  } else if (i !== null) {
    message = i < 40 ? 'Descansas muy poco entre series. Con 1–2 minutos rindes mejor en cada serie.' : 'Tu descanso entre series de aislamiento se ve razonable.';
  }
  return { overall: a, compound: c, isolation: i, samples: all.length, message };
}

export const fmtRest = (sec: number | null) => (sec === null ? '—' : `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, '0')}`);

/** Cambio de peso corporal por semana (a partir de las últimas 4 semanas de registros). */
export function bodyTrend(body: BodyEntry[]): { perWeek: number; from: number; to: number } | null {
  const sorted = [...body].sort((a, b) => a.date.localeCompare(b.date));
  if (sorted.length < 2) return null;
  const last = sorted[sorted.length - 1];
  const since = new Date(last.date).getTime() - 28 * 86400000;
  const win = sorted.filter((x) => new Date(x.date).getTime() >= since);
  if (win.length < 2) return null;
  const a = win[0];
  const days = (new Date(last.date).getTime() - new Date(a.date).getTime()) / 86400000;
  if (days < 5) return null;
  return { perWeek: ((last.weight - a.weight) / days) * 7, from: a.weight, to: last.weight };
}

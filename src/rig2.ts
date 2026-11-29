/**
 * Motor de animación v2: maniquí 2D con cinemática inversa (IK).
 * Las manos y los pies se colocan en puntos de contacto (barra, agarre, plataforma, suelo)
 * y el codo/rodilla se calculan, de modo que las articulaciones nunca "se rompen".
 * Ángulos (grados): 0 = abajo, 90 = derecha (frente), 180 = arriba, 270 = izquierda.
 */
export type V = [number, number];

export type Key = {
  hip?: V;
  sh?: V; // hombro (si se da junto a `hip`, define el torso)
  torso?: number; // ángulo cadera→hombro cuando no hay `sh`
  hand?: V; // objetivo IK de la mano
  arm?: [number, number]; // FK [brazo, antebrazo]
  foot?: V; // objetivo IK del tobillo
  leg?: [number, number]; // FK [muslo, pierna]
  foot2?: V;
  leg2?: [number, number];
  heel?: number; // talón elevado (px)
  fa?: number; // ángulo del pie (0 = hacia delante)
  body?: number; // modo tabla/flexión: ángulo del cuerpo sobre la horizontal (requiere foot)
  headTilt?: number;
};

export type Attach = 'hand' | 'hand2' | 'sh' | 'hip' | 'foot' | 'knee' | 'elbow' | 'head';
export type P = V | Attach;

export type Eq =
  | { k: 'pad'; x1: number; y1: number; x2: number; y2: number; w?: number; color?: string; z?: 'back' | 'front' }
  | { k: 'line'; a: P; b: P; w?: number; color?: string; z?: 'back' | 'front'; cap?: boolean }
  | { k: 'rect'; x: number; y: number; w: number; h: number; color?: string; r?: number; z?: 'back' | 'front' }
  | { k: 'circle'; at: P; r: number; color?: string; z?: 'back' | 'front'; stroke?: string }
  | { k: 'plate'; at: P; r: number; kind?: 'plate' | 'db' | 'kb' }
  | { k: 'rod'; at: P; ang: number; len: number; w?: number; color?: string; off?: number }
  | { k: 'pulley'; at: V; r?: number }
  | { k: 'stack'; x: number; top: number; w: number; follow?: P; gain?: number; ref?: P };

export type Anim = {
  view?: 'side' | 'front';
  A: Key;
  B: Key;
  eq?: Eq[];
  elbow?: V; // dirección preferida del codo
  knee?: V; // dirección preferida de la rodilla
  knee2?: V; // rodilla de la pierna trasera
  /** Fotograma extra opcional (A → M → B → M → A) para trayectorias curvas */
  M?: Key;
};

export const G = 184; // suelo
export const LEN = { torso: 46, ua: 25, fa: 24, th: 36, sh: 36, foot: 14 };
const R = { torso: [9.5, 11], th: [7.5, 5.2], sh: [5.2, 3.6], ua: [5.4, 4.3], fa: [4.3, 3.4], neck: 3.6, head: 9.5, hand: 3.6 };

const rad = (d: number) => (d * Math.PI) / 180;
export const dir = (a: number): V => [Math.sin(rad(a)), Math.cos(rad(a))];
const add = (p: V, q: V): V => [p[0] + q[0], p[1] + q[1]];
const sub = (p: V, q: V): V => [p[0] - q[0], p[1] - q[1]];
const mul = (p: V, k: number): V => [p[0] * k, p[1] * k];
const dist = (p: V, q: V) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpV = (a: V, b: V, t: number): V => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

export function ik(root: V, target: V, l1: number, l2: number, pref: V): { mid: V; end: V } {
  const dx = target[0] - root[0];
  const dy = target[1] - root[1];
  const d = Math.hypot(dx, dy) || 1e-6;
  const ux = dx / d;
  const uy = dy / d;
  const dd = Math.min(Math.max(d, Math.abs(l1 - l2) + 0.5), l1 + l2 - 0.01);
  const a = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd);
  const h = Math.sqrt(Math.max(l1 * l1 - a * a, 0));
  const base: V = [root[0] + ux * a, root[1] + uy * a];
  const perp: V = [-uy, ux];
  const s = perp[0] * pref[0] + perp[1] * pref[1] >= 0 ? 1 : -1;
  return { mid: [base[0] + perp[0] * h * s, base[1] + perp[1] * h * s], end: [root[0] + ux * dd, root[1] + uy * dd] };
}

function lerpKey(A: Key, B: Key, t: number): Key {
  const out: Key = {};
  (Object.keys({ ...A, ...B }) as (keyof Key)[]).forEach((k) => {
    const a = A[k] ?? B[k];
    const b = B[k] ?? A[k];
    if (a === undefined || b === undefined) return;
    if (typeof a === 'number') (out as Record<string, unknown>)[k] = lerp(a, b as number, t);
    else (out as Record<string, unknown>)[k] = (a as number[]).map((x, i) => lerp(x, (b as number[])[i], t));
  });
  return out;
}

export type Joints = {
  hip: V; sh: V; head: V; torsoAng: number;
  elbow: V; wrist: V; elbow2: V; wrist2: V;
  knee: V; ankle: V; toe: V; heelPt: V;
  knee2: V; ankle2: V; toe2: V; heelPt2: V;
};

export function solve(anim: Anim, key: Key): Joints {
  const kpref = anim.knee ?? [1, -0.1];
  const epref = anim.elbow ?? [-0.6, 1];
  let hip: V;
  let sh: V;
  let torsoAng: number;
  let foot = key.foot;

  if (key.body !== undefined && key.foot) {
    const u: V = [Math.cos(rad(key.body)), -Math.sin(rad(key.body))];
    hip = add(key.foot, mul(u, LEN.th + LEN.sh));
    sh = add(key.foot, mul(u, LEN.th + LEN.sh + LEN.torso));
    torsoAng = (Math.atan2(sh[0] - hip[0], sh[1] - hip[1]) * 180) / Math.PI;
  } else if (key.hip && key.sh) {
    hip = key.hip;
    sh = key.sh;
    torsoAng = (Math.atan2(sh[0] - hip[0], sh[1] - hip[1]) * 180) / Math.PI;
  } else if (key.sh && key.torso !== undefined) {
    sh = key.sh;
    torsoAng = key.torso;
    hip = sub(sh, mul(dir(torsoAng), LEN.torso));
  } else {
    hip = key.hip ?? [100, 100];
    torsoAng = key.torso ?? 180;
    sh = add(hip, mul(dir(torsoAng), LEN.torso));
  }

  const lift = key.heel ?? 0;
  const fa = (p: V | undefined): V | undefined => (p && lift ? [p[0], p[1] - lift] : p);
  foot = fa(foot);
  const foot2 = fa(key.foot2) ?? (foot ? ([foot[0] - 3, foot[1]] as V) : undefined);

  const leg = (target: V | undefined, fk: [number, number] | undefined, off = 0, pref: V = kpref) => {
    if (target && !(key.body !== undefined)) {
      const r = ik(hip, target, LEN.th, LEN.sh, pref);
      return { knee: r.mid, ankle: r.end };
    }
    const [a, b] = fk ?? [0, 0];
    const knee = add(hip, mul(dir(a), LEN.th));
    return { knee: [knee[0] + off, knee[1]] as V, ankle: add(knee, mul(dir(b), LEN.sh)) };
  };
  let L1;
  if (key.body !== undefined && key.foot) {
    const u: V = [Math.cos(rad(key.body)), -Math.sin(rad(key.body))];
    L1 = { knee: add(key.foot, mul(u, LEN.sh)), ankle: key.foot };
  } else L1 = leg(foot, key.leg);
  const L2 = key.leg2 || foot2 ? leg(foot2, key.leg2 ?? key.leg, -3, anim.knee2 ?? kpref) : { knee: [L1.knee[0] - 3, L1.knee[1]] as V, ankle: [L1.ankle[0] - 3, L1.ankle[1]] as V };

  const armOf = (target: V | undefined, fk: [number, number] | undefined) => {
    if (target) {
      const r = ik(sh, target, LEN.ua, LEN.fa, epref);
      return { elbow: r.mid, wrist: r.end };
    }
    const [a, b] = fk ?? [0, 0];
    const e = add(sh, mul(dir(a), LEN.ua));
    return { elbow: e, wrist: add(e, mul(dir(b), LEN.fa)) };
  };
  const A1 = armOf(key.hand, key.arm);
  const A2 = { elbow: [A1.elbow[0] - 2, A1.elbow[1]] as V, wrist: [A1.wrist[0] - 2, A1.wrist[1]] as V };

  const footPts = (ankle: V, toeSign = 1) => {
    const dg = G - ankle[1];
    let toe: V;
    if (key.fa !== undefined) toe = add(ankle, mul([Math.cos(rad(key.fa)), Math.sin(rad(key.fa))], LEN.foot));
    else if (dg < 24 && dg >= 0) {
      const dx = Math.sqrt(Math.max(LEN.foot * LEN.foot - dg * dg, 4));
      toe = [ankle[0] + dx * toeSign, G];
    } else toe = add(ankle, [LEN.foot * 0.93, LEN.foot * 0.35]);
    const heelPt: V = [ankle[0] - 4.5, Math.min(ankle[1] + 5, G)];
    return { toe, heelPt };
  };
  const f1 = footPts(L1.ankle);
  const f2 = footPts(L2.ankle);
  const head = add(sh, mul(dir(torsoAng + (key.headTilt ?? 0)), 11 + R.head));

  return {
    hip, sh, head, torsoAng,
    elbow: A1.elbow, wrist: A1.wrist, elbow2: A2.elbow, wrist2: A2.wrist,
    knee: L1.knee, ankle: L1.ankle, toe: f1.toe, heelPt: f1.heelPt,
    knee2: L2.knee, ankle2: L2.ankle, toe2: f2.toe, heelPt2: f2.heelPt,
  };
}

/** Convierte cualquier forma de definir el torso (body, torso, sh) en {hip, sh}. */
export function normalizeKey(key: Key): Key {
  let hip: V;
  let sh: V;
  if (key.body !== undefined && key.foot) {
    const u: V = [Math.cos(rad(key.body)), -Math.sin(rad(key.body))];
    hip = add(key.foot, mul(u, LEN.th + LEN.sh));
    sh = add(key.foot, mul(u, LEN.th + LEN.sh + LEN.torso));
  } else if (key.hip && key.sh) {
    hip = key.hip;
    sh = key.sh;
  } else if (key.sh && key.torso !== undefined) {
    sh = key.sh;
    hip = sub(sh, mul(dir(key.torso), LEN.torso));
  } else {
    hip = key.hip ?? [100, 100];
    sh = add(hip, mul(dir(key.torso ?? 180), LEN.torso));
  }
  const out: Key = { ...key, hip, sh };
  delete out.torso;
  delete out.body;
  return out;
}

export const keyAt = (anim: Anim, t: number): Key => {
  const A = normalizeKey(anim.A);
  const B = normalizeKey(anim.B);
  if (anim.M) {
    const M = normalizeKey(anim.M);
    return t < 0.5 ? lerpKey(A, M, t * 2) : lerpKey(M, B, (t - 0.5) * 2);
  }
  return lerpKey(A, B, t);
};
export const _oldKeyAt = (anim: Anim, t: number): Key => {
  if (anim.M) return t < 0.5 ? lerpKey(anim.A, anim.M, t * 2) : lerpKey(anim.M, anim.B, (t - 0.5) * 2);
  return lerpKey(anim.A, anim.B, t);
};

/** Vaivén suave con pausa en los extremos. */
export function pingPong(timeMs: number, periodMs: number): number {
  const ph = (timeMs % periodMs) / periodMs;
  const hold = 0.12;
  const x = ph < 0.5 ? Math.min(1, Math.max(0, (ph - hold / 2) / (0.5 - hold))) : 1 - Math.min(1, Math.max(0, (ph - 0.5 - hold / 2) / (0.5 - hold)));
  return 0.5 - 0.5 * Math.cos(Math.PI * x);
}

export const _internal = { R, dist, lerpV };

import { Anim, Attach, Eq, G, Joints, P, V, _internal, keyAt, solve } from './rig2';

export type Prim =
  | { t: 'poly'; pts: V[]; fill: string; op?: number }
  | { t: 'circle'; cx: number; cy: number; r: number; fill: string; stroke?: string; sw?: number; op?: number }
  | { t: 'line'; x1: number; y1: number; x2: number; y2: number; stroke: string; sw: number; op?: number };

const C = {
  skin: '#DDE2EC', skinFar: '#9CA5B8', short: '#2E3342', shortFar: '#242834',
  hair: '#2A2E38', hl: '#FF4D4D', hl2: '#FF8A5C',
  metal: '#7A8296', metalLt: '#A9B1C2', pad: '#3B4150', plate: '#252932', rim: '#8E97AB', accent: '#B6F23C',
  stack: '#2D313C', floor: '#2A2D36',
};
const { R } = _internal;

const unit = (a: V, b: V): V => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
};
const lerpP = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

function capsule(p: V, q: V, r1: number, r2: number, fill: string, op?: number): Prim[] {
  const u = unit(p, q);
  const n: V = [-u[1], u[0]];
  return [
    { t: 'poly', pts: [[p[0] + n[0] * r1, p[1] + n[1] * r1], [q[0] + n[0] * r2, q[1] + n[1] * r2], [q[0] - n[0] * r2, q[1] - n[1] * r2], [p[0] - n[0] * r1, p[1] - n[1] * r1]], fill, op },
    { t: 'circle', cx: p[0], cy: p[1], r: r1, fill, op },
    { t: 'circle', cx: q[0], cy: q[1], r: r2, fill, op },
  ];
}

function foot(ankle: V, heel: V, toe: V, fill: string): Prim[] {
  return [
    { t: 'poly', pts: [[ankle[0] - 2.5, ankle[1] - 2], [ankle[0] + 3, ankle[1] - 2], toe, heel], fill },
    { t: 'circle', cx: toe[0], cy: toe[1] - 1.5, r: 2.6, fill },
  ];
}

/** Resalta un músculo sobre un hueso. side=+1 cara anatómica frontal, -1 espalda. */
function overlay(P: V, Q: V, t0: number, t1: number, side: number, off: number, r: number, frontSign: number, color: string, op: number): Prim[] {
  const u = unit(P, Q);
  const n: V = [frontSign * -u[1] * side, frontSign * u[0] * side];
  const a = lerpP(P, Q, t0);
  const b = lerpP(P, Q, t1);
  return capsule([a[0] + n[0] * off, a[1] + n[1] * off], [b[0] + n[0] * off, b[1] + n[1] * off], r, r, color, op);
}

function muscles(j: Joints, groups: { g: string; strong: boolean }[]): Prim[] {
  const out: Prim[] = [];
  for (const { g, strong } of groups) {
    const col = strong ? C.hl : C.hl2;
    const op = strong ? 0.88 : 0.6;
    // frontSign: torso usa (-dy,dx); extremidades usan (dy,-dx)
    const T = (t0: number, t1: number, side: number, off: number, r: number) => overlay(j.hip, j.sh, t0, t1, side, off, r, 1, col, op);
    const UA = (t0: number, t1: number, side: number, off: number, r: number) => overlay(j.sh, j.elbow, t0, t1, side, off, r, -1, col, op);
    const TH = (t0: number, t1: number, side: number, off: number, r: number) => overlay(j.hip, j.knee, t0, t1, side, off, r, -1, col, op);
    const SH = (t0: number, t1: number, side: number, off: number, r: number) => overlay(j.knee, j.ankle, t0, t1, side, off, r, -1, col, op);
    if (g === 'pecho') out.push(...T(0.58, 0.9, 1, 3.2, 5.6));
    else if (g === 'espalda') out.push(...T(0.3, 0.92, -1, 3.4, 5.6));
    else if (g === 'hombros') out.push({ t: 'circle', cx: j.sh[0], cy: j.sh[1], r: 6.3, fill: col, op }, ...UA(0.0, 0.42, 1, 0.5, 4));
    else if (g === 'biceps') out.push(...UA(0.2, 0.85, 1, 1.4, 3));
    else if (g === 'triceps') out.push(...UA(0.15, 0.85, -1, 1.4, 3.1));
    else if (g === 'abdomen') out.push(...T(0.08, 0.5, 1, 3.2, 4.4));
    else if (g === 'cuadriceps') out.push(...TH(0.14, 0.9, 1, 2.2, 4.4));
    else if (g === 'isquios') out.push(...TH(0.14, 0.9, -1, 2.2, 4.4));
    else if (g === 'gluteos') {
      const u = unit(j.hip, j.sh);
      out.push({ t: 'circle', cx: j.hip[0] + u[1] * 4.5, cy: j.hip[1] - u[0] * 4.5, r: 7.4, fill: col, op });
    } else if (g === 'gemelos') out.push(...SH(0.08, 0.62, -1, 1.2, 3.1));
  }
  return out;
}

function resolve(p: P, j: Joints): V {
  if (typeof p !== 'string') return p;
  const m: Record<Attach, V> = { hand: j.wrist, hand2: j.wrist2, sh: j.sh, hip: j.hip, foot: j.ankle, knee: j.knee, elbow: j.elbow, head: j.head };
  return m[p];
}

function drawEq(e: Eq, j: Joints, jA: Joints): Prim[] {
  switch (e.k) {
    case 'pad':
      return [
        { t: 'line', x1: e.x1, y1: e.y1, x2: e.x2, y2: e.y2, stroke: e.color ?? C.pad, sw: e.w ?? 9 },
        { t: 'line', x1: e.x1, y1: e.y1 - 0, x2: e.x2, y2: e.y2, stroke: C.accent, sw: 0.8, op: 0.35 },
      ];
    case 'line': {
      const a = resolve(e.a, j);
      const b = resolve(e.b, j);
      return [{ t: 'line', x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: e.color ?? C.metal, sw: e.w ?? 2.4 }];
    }
    case 'rect': {
      const r = e.r ?? 2;
      return [{ t: 'poly', pts: [[e.x + r, e.y], [e.x + e.w - r, e.y], [e.x + e.w, e.y + r], [e.x + e.w, e.y + e.h - r], [e.x + e.w - r, e.y + e.h], [e.x + r, e.y + e.h], [e.x, e.y + e.h - r], [e.x, e.y + r]], fill: e.color ?? C.metal }];
    }
    case 'circle': {
      const c = resolve(e.at, j);
      return [{ t: 'circle', cx: c[0], cy: c[1], r: e.r, fill: e.color ?? C.metal, stroke: e.stroke }];
    }
    case 'rod': {
      const c = resolve(e.at, j);
      const dv: V = [Math.cos((e.ang * Math.PI) / 180), Math.sin((e.ang * Math.PI) / 180)];
      const m: V = [c[0] + dv[1] * -(e.off ?? 0), c[1] + dv[0] * (e.off ?? 0)];
      return [{ t: 'line', x1: m[0] - dv[0] * e.len / 2, y1: m[1] - dv[1] * e.len / 2, x2: m[0] + dv[0] * e.len / 2, y2: m[1] + dv[1] * e.len / 2, stroke: e.color ?? C.metalLt, sw: e.w ?? 5 }];
    }
    case 'pulley':
      return [
        { t: 'circle', cx: e.at[0], cy: e.at[1], r: e.r ?? 5.5, fill: C.stack, stroke: C.metalLt, sw: 1.6 },
        { t: 'circle', cx: e.at[0], cy: e.at[1], r: 1.6, fill: C.metalLt },
      ];
    case 'plate': {
      const c = resolve(e.at, j);
      if (e.kind === 'db')
        return [
          { t: 'circle', cx: c[0], cy: c[1], r: e.r, fill: C.plate, stroke: C.rim, sw: 1.2 },
          { t: 'circle', cx: c[0], cy: c[1], r: 1.8, fill: C.rim },
        ];
      if (e.kind === 'kb')
        return [
          { t: 'circle', cx: c[0], cy: c[1] + e.r * 0.5, r: e.r, fill: C.plate, stroke: C.rim, sw: 1.2 },
          { t: 'circle', cx: c[0], cy: c[1] - e.r * 0.4, r: e.r * 0.62, fill: 'none', stroke: C.rim, sw: 1.6 },
        ];
      return [
        { t: 'circle', cx: c[0], cy: c[1], r: e.r, fill: C.plate, stroke: C.rim, sw: 1.6 },
        { t: 'circle', cx: c[0], cy: c[1], r: e.r * 0.62, fill: 'none', stroke: C.rim, sw: 0.8, op: 0.6 },
        { t: 'circle', cx: c[0], cy: c[1], r: 2.4, fill: C.rim },
      ];
    }
    case 'stack': {
      const f = e.follow ? resolve(e.follow, j) : null;
      const f0 = e.follow ? resolve(e.follow, jA) : null;
      const ref = e.ref ? resolve(e.ref, j) : null;
      const move = f && f0 ? Math.hypot(f[0] - f0[0], f[1] - f0[1]) * (e.gain ?? 0.7) : 0;
      void ref;
      const out: Prim[] = [{ t: 'poly', pts: [[e.x, e.top], [e.x + e.w, e.top], [e.x + e.w, G], [e.x, G]], fill: C.stack }];
      for (let y = e.top + 10; y < G - 6; y += 5) out.push({ t: 'line', x1: e.x + 1, y1: y, x2: e.x + e.w - 1, y2: y, stroke: '#1B1E26', sw: 0.8 });
      // bloque levantado
      const by = G - 40 - move;
      out.push({ t: 'poly', pts: [[e.x + 1, by], [e.x + e.w - 1, by], [e.x + e.w - 1, by + 22], [e.x + 1, by + 22]], fill: '#454B5C' });
      out.push({ t: 'line', x1: e.x + 1, y1: by, x2: e.x + e.w - 1, y2: by, stroke: C.accent, sw: 1.2 });
      return out;
    }
  }
}

const isFront = (e: Eq) => e.k === 'plate' || e.k === 'rod' || (e.k === 'line' && (e.z === 'front' || typeof e.a === 'string' || typeof e.b === 'string')) || (e.k !== 'line' && 'z' in e && e.z === 'front');

export function renderSide(anim: Anim, t: number, groups: { g: string; strong: boolean }[], ghost = false): Prim[] {
  const key = keyAt(anim, t);
  const j = solve(anim, key);
  const jA = solve(anim, anim.A);
  const out: Prim[] = [];

  if (ghost) {
    // esqueleto fino: líneas y puntos en las articulaciones
    const gc = '#B6F23C';
    const seg = (p: V, q: V): Prim => ({ t: 'line', x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: gc, sw: 2.2, op: 0.4 });
    const dot = (p: V): Prim => ({ t: 'circle', cx: p[0], cy: p[1], r: 2.4, fill: gc, op: 0.5 });
    return [
      seg(j.hip, j.knee), seg(j.knee, j.ankle), seg(j.hip, j.sh), seg(j.sh, j.elbow), seg(j.elbow, j.wrist),
      dot(j.hip), dot(j.knee), dot(j.ankle), dot(j.sh), dot(j.elbow), dot(j.wrist),
      { t: 'circle', cx: j.head[0], cy: j.head[1], r: R.head, fill: 'none', stroke: gc, sw: 1.6, op: 0.4 },
    ];
  }

  // suelo + sombra
  out.push({ t: 'line', x1: 4, y1: G + 1.5, x2: 196, y2: G + 1.5, stroke: C.floor, sw: 3 });
  out.push({ t: 'circle', cx: (j.hip[0] + j.ankle[0]) / 2, cy: G + 1, r: 26, fill: '#000', op: 0.18 });

  for (const e of anim.eq ?? []) if (!isFront(e)) out.push(...drawEq(e, j, jA));

  // miembros lejanos
  out.push(...capsule(j.hip, j.knee2, R.th[0], R.th[1], C.skinFar), ...capsule(j.knee2, j.ankle2, R.sh[0], R.sh[1], C.skinFar), ...foot(j.ankle2, j.heelPt2, j.toe2, C.skinFar));
  out.push(...capsule(j.hip, lerpP(j.hip, j.knee2, 0.5), R.th[0] + 0.4, R.th[0] - 0.8, C.shortFar));
  out.push(...capsule(j.sh, j.elbow2, R.ua[0], R.ua[1], C.skinFar), ...capsule(j.elbow2, j.wrist2, R.fa[0], R.fa[1], C.skinFar));

  // torso, cuello, cabeza
  out.push(...capsule(j.hip, j.sh, R.torso[0], R.torso[1], C.skin));
  out.push(...capsule(j.hip, lerpP(j.hip, j.sh, 0.28), R.torso[0] + 0.5, R.torso[0] + 0.3, C.short));
  const nk = unit(j.hip, j.sh);
  const nb: V = [j.sh[0] + nk[0] * 7, j.sh[1] + nk[1] * 7];
  out.push(...capsule(j.sh, nb, R.neck, R.neck, C.skin));
  out.push({ t: 'circle', cx: j.head[0] - 1.6, cy: j.head[1] - 1.4, r: R.head + 0.6, fill: C.hair });
  out.push({ t: 'circle', cx: j.head[0] + 0.8, cy: j.head[1] + 0.4, r: R.head - 0.5, fill: C.skin });

  // miembros cercanos
  out.push(...capsule(j.hip, j.knee, R.th[0], R.th[1], C.skin), ...capsule(j.knee, j.ankle, R.sh[0], R.sh[1], C.skin), ...foot(j.ankle, j.heelPt, j.toe, C.skin));
  out.push(...capsule(j.hip, lerpP(j.hip, j.knee, 0.5), R.th[0] + 0.5, R.th[0] - 0.9, C.short));

  // músculos resaltados
  out.push(...muscles(j, groups));

  // brazo cercano (encima del torso)
  out.push(...capsule(j.sh, j.elbow, R.ua[0], R.ua[1], C.skin), ...capsule(j.elbow, j.wrist, R.fa[0], R.fa[1], C.skin));
  out.push(...muscles({ ...j }, groups.filter((x) => ['biceps', 'triceps', 'hombros'].includes(x.g))).filter((p) => p.t !== 'poly' || true));
  out.push({ t: 'circle', cx: j.wrist[0], cy: j.wrist[1], r: R.hand, fill: C.skin });

  for (const e of anim.eq ?? []) if (isFront(e)) out.push(...drawEq(e, j, jA));
  out.push({ t: 'circle', cx: j.wrist[0], cy: j.wrist[1], r: 2.6, fill: C.skin });
  return out;
}

/** Vista frontal simétrica (elevaciones laterales, abducción, etc.). Key: arm=[brazo,antebrazo] y leg=[muslo,pierna], desde la vertical hacia afuera. */
export function renderFront(anim: Anim, t: number, groups: { g: string; strong: boolean }[], ghost = false): Prim[] {
  const key = keyAt(anim, t);
  const [u, f] = key.arm ?? [8, 8];
  const [th, sh] = key.leg ?? [4, 3];
  const cx = 100;
  const shY = 62;
  const hipY = 118;
  const rr = (d: number) => (d * Math.PI) / 180;
  const out: Prim[] = [];
  if (ghost) {
    const gc = '#B6F23C';
    const line = (p: V, q: V): Prim => ({ t: 'line', x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: gc, sw: 2.2, op: 0.4 });
    const dot = (p: V): Prim => ({ t: 'circle', cx: p[0], cy: p[1], r: 2.4, fill: gc, op: 0.5 });
    for (const sg of [-1, 1]) {
      const s0: V = [cx + sg * 18, shY + 2];
      const e: V = [s0[0] + sg * Math.sin(rr(u)) * 25, s0[1] + Math.cos(rr(u)) * 25];
      const w: V = [e[0] + sg * Math.sin(rr(f)) * 24, e[1] + Math.cos(rr(f)) * 24];
      const h0: V = [cx + sg * 8, hipY];
      const k: V = [h0[0] + sg * Math.sin(rr(th)) * 36, h0[1] + Math.cos(rr(th)) * 36];
      const a: V = [k[0] + sg * Math.sin(rr(sh)) * 36, k[1] + Math.cos(rr(sh)) * 36];
      out.push(line(s0, e), line(e, w), line(h0, k), line(k, a), dot(e), dot(w), dot(k), dot(a));
    }
    return out;
  }
  out.push({ t: 'line', x1: 4, y1: G + 1.5, x2: 196, y2: G + 1.5, stroke: C.floor, sw: 3 });
  out.push({ t: 'circle', cx, cy: G + 1, r: 34, fill: '#000', op: 0.18 });
  for (const e of anim.eq ?? []) {
    if (e.k === 'rect') out.push(...drawEq(e, {} as Joints, {} as Joints));
    if (e.k === 'pad') out.push(...drawEq(e, {} as Joints, {} as Joints));
  }
  const hot = (g: string) => groups.find((x) => x.g === g);
  // piernas
  for (const s of [-1, 1]) {
    const h0: V = [cx + s * 8, hipY];
    const k: V = [h0[0] + s * Math.sin(rr(th)) * 36, h0[1] + Math.cos(rr(th)) * 36];
    const a: V = [k[0] + s * Math.sin(rr(sh)) * 36, k[1] + Math.cos(rr(sh)) * 36];
    out.push(...capsule(h0, k, 7.6, 5.4, C.skin), ...capsule(k, a, 5.4, 3.7, C.skin));
    out.push(...capsule([a[0], a[1]], [a[0] + s * 6, G - 2.5], 3.6, 3.2, C.skin));
    out.push(...capsule(h0, [h0[0] + (k[0] - h0[0]) * 0.5, h0[1] + (k[1] - h0[1]) * 0.5], 8, 7.2, C.short));
    const gl = hot('gluteos') ?? hot('cuadriceps');
    if (gl) out.push(...capsule([h0[0] + (k[0] - h0[0]) * 0.1, h0[1] + 2], [h0[0] + (k[0] - h0[0]) * 0.85, h0[1] + (k[1] - h0[1]) * 0.85], 4.5, 3.6, gl.strong ? C.hl : C.hl2, 0.8));
  }
  // torso
  out.push({ t: 'poly', pts: [[cx - 17, shY], [cx + 17, shY], [cx + 11, hipY], [cx - 11, hipY]], fill: C.skin });
  out.push({ t: 'poly', pts: [[cx - 11, hipY - 10], [cx + 11, hipY - 10], [cx + 11, hipY + 4], [cx - 11, hipY + 4]], fill: C.short });
  if (hot('pecho')) out.push({ t: 'poly', pts: [[cx - 15, shY + 2], [cx + 15, shY + 2], [cx + 13, shY + 22], [cx - 13, shY + 22]], fill: C.hl, op: 0.8 });
  if (hot('espalda')) out.push({ t: 'poly', pts: [[cx - 15, shY + 4], [cx + 15, shY + 4], [cx + 9, shY + 40], [cx - 9, shY + 40]], fill: C.hl, op: 0.7 });
  if (hot('abdomen')) out.push({ t: 'poly', pts: [[cx - 8, shY + 24], [cx + 8, shY + 24], [cx + 8, hipY - 12], [cx - 8, hipY - 12]], fill: C.hl, op: 0.8 });
  out.push(...capsule([cx, shY - 2], [cx, shY - 10], 4, 4, C.skin));
  out.push({ t: 'circle', cx, cy: shY - 20, r: 10, fill: C.hair });
  out.push({ t: 'circle', cx, cy: shY - 19.4, r: 9.2, fill: C.skin });
  // brazos
  for (const s of [-1, 1]) {
    const s0: V = [cx + s * 18, shY + 2];
    const e: V = [s0[0] + s * Math.sin(rr(u)) * 25, s0[1] + Math.cos(rr(u)) * 25];
    const w: V = [e[0] + s * Math.sin(rr(f)) * 24, e[1] + Math.cos(rr(f)) * 24];
    out.push(...capsule(s0, e, 4.9, 3.9, C.skin), ...capsule(e, w, 3.9, 3, C.skin));
    out.push({ t: 'circle', cx: w[0], cy: w[1], r: 3.6, fill: C.skin });
    if (hot('hombros')) out.push({ t: 'circle', cx: s0[0], cy: s0[1], r: 6.6, fill: C.hl, op: 0.85 }, ...capsule(s0, [s0[0] + (e[0] - s0[0]) * 0.4, s0[1] + (e[1] - s0[1]) * 0.4], 4.4, 4, C.hl, 0.8));
    if (hot('biceps') || hot('triceps')) out.push(...capsule([s0[0] + (e[0] - s0[0]) * 0.2, s0[1] + (e[1] - s0[1]) * 0.2], [s0[0] + (e[0] - s0[0]) * 0.85, s0[1] + (e[1] - s0[1]) * 0.85], 3.2, 3, C.hl, 0.8));
    if (e && anim.eq?.some((q) => q.k === 'plate')) out.push({ t: 'circle', cx: w[0], cy: w[1] + 3, r: 6, fill: C.plate, stroke: C.rim, sw: 1.2 });
  }
  return out;
}

export const renderAnim = (anim: Anim, t: number, groups: { g: string; strong: boolean }[]): Prim[] =>
  anim.view === 'front' ? renderFront(anim, t, groups) : renderSide(anim, t, groups);

const ghostCache = new WeakMap<Anim, Prim[]>();
/** Siluetas tenues de la posición inicial y final: muestran el recorrido completo de un vistazo. */
export function ghostLayer(anim: Anim): Prim[] {
  let g = ghostCache.get(anim);
  if (!g) {
    const f = anim.view === 'front' ? renderFront : renderSide;
    g = [...f(anim, 0, [], true), ...f(anim, 1, [], true)];
    ghostCache.set(anim, g);
  }
  return g;
}

const boundsCache = new WeakMap<Anim, { cx: number; cy: number; size: number }>();

/** Encuadre automático: caja que contiene la figura y el equipo en toda la animación. */
export function animBounds(anim: Anim): { cx: number; cy: number; size: number } {
  const hit = boundsCache.get(anim);
  if (hit) return hit;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const see = (x: number, y: number, r = 0) => {
    x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r);
  };
  for (const t of [0, 0.25, 0.5, 0.75, 1]) {
    for (const p of renderAnim(anim, t, [])) {
      if (p.t === 'circle') {
        if (p.fill === '#000') continue;
        see(p.cx, p.cy, p.r);
      } else if (p.t === 'poly') p.pts.forEach((q) => see(q[0], q[1]));
      else if (p.y1 < G + 1) { see(p.x1, p.y1, p.sw / 2); see(p.x2, p.y2, p.sw / 2); }
    }
  }
  const w = x1 - x0;
  const h = Math.max(y1, G + 4) - y0;
  const size = Math.min(210, Math.max(w, h, 120) * 1.1 + 8);
  const out = { cx: (x0 + x1) / 2, cy: Math.max(y1, G + 4) - h / 2, size };
  boundsCache.set(anim, out);
  return out;
}

/** Flecha que muestra hacia dónde se mueve la parte principal del cuerpo (de A hacia B). */
export function moverArrow(anim: Anim): { from: V; to: V } | null {
  if (anim.view === 'front') return null;
  const jA = solve(anim, anim.A);
  const jB = solve(anim, anim.B);
  const cands: [V, V][] = [[jA.wrist, jB.wrist], [jA.ankle, jB.ankle], [jA.hip, jB.hip], [jA.sh, jB.sh]];
  let best: [V, V] | null = null;
  let bd = 0;
  for (const [a, b] of cands) {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (d > bd) { bd = d; best = [a, b]; }
  }
  if (!best || bd < 10) return null;
  const [a, b] = best;
  const u: V = [(b[0] - a[0]) / bd, (b[1] - a[1]) / bd];
  const n: V = [-u[1], u[0]];
  const off = 9;
  const k = 0.18;
  return {
    from: [a[0] + u[0] * bd * k + n[0] * off, a[1] + u[1] * bd * k + n[1] * off],
    to: [b[0] - u[0] * bd * k + n[0] * off, b[1] - u[1] * bd * k + n[1] * off],
  };
}

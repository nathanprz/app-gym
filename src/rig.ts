/**
 * Esqueleto 2D para animar ejercicios. Todos los ángulos son absolutos, en grados:
 * 0 = hacia abajo, 90 = hacia la derecha (el frente de la figura), 180 = arriba, -90 = atrás.
 */
export type Pose = number[]; // [torso, brazoSup, antebrazo, muslo, pierna, muslo2?, pierna2?, elevTalón?]
export type Prop =
  | { k: 'l'; x1: number; y1: number; x2: number; y2: number; w?: number }
  | { k: 'c'; x: number; y: number; r: number };
export type Anim = {
  view?: 'side' | 'front';
  anchor: 'foot' | 'hip' | 'hand';
  at: [number, number];
  A: Pose;
  B: Pose;
  load?: 'hand' | 'shoulder' | 'hip';
  props?: Prop[];
};

export type Seg = { x1: number; y1: number; x2: number; y2: number; far?: boolean; w?: number };
export type Frame = { segs: Seg[]; head: { x: number; y: number; r: number }; load?: { x: number; y: number; r: number } };

export const GROUND = 170;
const L = { torso: 50, arm: 28, fore: 26, thigh: 36, shin: 36, foot: 14 };
const rad = (d: number) => (d * Math.PI) / 180;
const dir = (deg: number, len: number) => [Math.sin(rad(deg)) * len, Math.cos(rad(deg)) * len];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function lerpPose(A: Pose, B: Pose, t: number): Pose {
  const n = Math.max(A.length, B.length);
  const get = (p: Pose, i: number) => p[i] ?? (i === 5 ? p[3] : i === 6 ? p[4] : 0);
  return Array.from({ length: n }, (_, i) => lerp(get(A, i), get(B, i), t));
}

function sideFrame(anim: Anim, p: Pose): Frame {
  const [t, u, f, th, sh] = p;
  const th2 = p[5] ?? th;
  const sh2 = p[6] ?? sh;
  const lift = p[7] ?? 0;

  // Todo relativo a la cadera (0,0)
  const hip = [0, 0];
  const sho = dir(t, L.torso);
  const elb = [sho[0] + dir(u, L.arm)[0], sho[1] + dir(u, L.arm)[1]];
  const wri = [elb[0] + dir(f, L.fore)[0], elb[1] + dir(f, L.fore)[1]];
  const kne = dir(th, L.thigh);
  const ank = [kne[0] + dir(sh, L.shin)[0], kne[1] + dir(sh, L.shin)[1]];
  const kne2 = dir(th2, L.thigh);
  const ank2 = [kne2[0] + dir(sh2, L.shin)[0], kne2[1] + dir(sh2, L.shin)[1]];

  // Colocar según el ancla
  let ox: number, oy: number;
  if (anim.anchor === 'hip') [ox, oy] = anim.at;
  else if (anim.anchor === 'hand') [ox, oy] = [anim.at[0] - wri[0], anim.at[1] - wri[1]];
  else [ox, oy] = [anim.at[0] - ank[0], anim.at[1] - lift - ank[1]];

  const P = (v: number[]) => [v[0] + ox, v[1] + oy];
  const [H, S, E, W, K, A, K2, A2] = [hip, sho, elb, wri, kne, ank, kne2, ank2].map(P);

  // Pie: la punta se queda en el suelo; con talón levantado se inclina
  const footLen = L.foot;
  const c = Math.min(lift / footLen, 0.99);
  const fx = Math.sqrt(1 - c * c) * footLen;
  const toe = [A[0] + fx, A[1] + c * footLen];
  const toe2 = [A2[0] + footLen, A2[1]];

  const neck = [S[0] + dir(t + 180, -12)[0], S[1] + dir(t + 180, -12)[1]];
  const headC = { x: S[0] + dir(t, 13)[0], y: S[1] + dir(t, 13)[1], r: 9 };
  void neck;

  const segs: Seg[] = [
    { x1: H[0], y1: H[1], x2: K2[0], y2: K2[1], far: true, w: 10 },
    { x1: K2[0], y1: K2[1], x2: A2[0], y2: A2[1], far: true, w: 7 },
    { x1: A2[0], y1: A2[1], x2: toe2[0], y2: toe2[1], far: true, w: 5 },
    { x1: H[0], y1: H[1], x2: S[0], y2: S[1], w: 14 },
    { x1: S[0], y1: S[1], x2: E[0], y2: E[1], w: 8 },
    { x1: E[0], y1: E[1], x2: W[0], y2: W[1], w: 6 },
    { x1: H[0], y1: H[1], x2: K[0], y2: K[1], w: 11 },
    { x1: K[0], y1: K[1], x2: A[0], y2: A[1], w: 8 },
    { x1: A[0], y1: A[1], x2: toe[0], y2: toe[1], w: 5 },
  ];
  const load =
    anim.load === 'hand' ? { x: W[0], y: W[1], r: 8 } : anim.load === 'shoulder' ? { x: S[0], y: S[1], r: 8 } : anim.load === 'hip' ? { x: H[0], y: H[1], r: 8 } : undefined;
  return { segs, head: headC, load };
}

/** Vista frontal simétrica. Pose = [brazoSup, antebrazo, muslo, pierna] medidos desde la vertical hacia afuera. */
function frontFrame(_anim: Anim, p: Pose): Frame {
  const [u, f, th, sh] = p;
  const cx = 100;
  const shY = 60;
  const hipY = 112;
  const segs: Seg[] = [
    { x1: cx - 16, y1: shY, x2: cx + 16, y2: shY },
    { x1: cx, y1: shY, x2: cx, y2: hipY },
    { x1: cx - 9, y1: hipY, x2: cx + 9, y2: hipY },
  ];
  for (const sgn of [-1, 1]) {
    const s0 = [cx + sgn * 16, shY];
    const e = [s0[0] + sgn * Math.sin(rad(u)) * L.arm, s0[1] + Math.cos(rad(u)) * L.arm];
    const w = [e[0] + sgn * Math.sin(rad(f)) * L.fore, e[1] + Math.cos(rad(f)) * L.fore];
    segs.push({ x1: s0[0], y1: s0[1], x2: e[0], y2: e[1] }, { x1: e[0], y1: e[1], x2: w[0], y2: w[1] });
    const h0 = [cx + sgn * 9, hipY];
    const k = [h0[0] + sgn * Math.sin(rad(th)) * L.thigh, h0[1] + Math.cos(rad(th)) * L.thigh];
    const a = [k[0] + sgn * Math.sin(rad(sh)) * L.shin, k[1] + Math.cos(rad(sh)) * L.shin];
    segs.push({ x1: h0[0], y1: h0[1], x2: k[0], y2: k[1] }, { x1: k[0], y1: k[1], x2: a[0], y2: a[1] });
  }
  return { segs, head: { x: cx, y: shY - 16, r: 9 } };
}

export const frameAt = (anim: Anim, t: number): Frame => {
  const p = lerpPose(anim.A, anim.B, t);
  return anim.view === 'front' ? frontFrame(anim, p) : sideFrame(anim, p);
};

/** Vaivén suave con una pequeña pausa en cada extremo. */
export function pingPong(timeMs: number, periodMs: number): number {
  const ph = (timeMs % periodMs) / periodMs; // 0..1
  const hold = 0.12;
  let x: number;
  if (ph < 0.5) x = Math.min(1, Math.max(0, (ph - hold / 2) / (0.5 - hold)));
  else x = 1 - Math.min(1, Math.max(0, (ph - 0.5 - hold / 2) / (0.5 - hold)));
  return 0.5 - 0.5 * Math.cos(Math.PI * x);
}

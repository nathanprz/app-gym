import { Anim, Eq, G, Key, LEN, V, dir } from './rig2';

/** Arquetipos de movimiento: cada ejercicio elige uno y un tipo de implemento. */
export type Impl = 'bar' | 'db' | 'kb' | 'none';

const add = (p: V, q: V): V => [p[0] + q[0], p[1] + q[1]];
const mul = (p: V, k: number): V => [p[0] * k, p[1] * k];
const lerpP = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const unitV = (a: V, b: V): V => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
};
const shOf = (hip: V, torso: number): V => add(hip, mul(dir(torso), LEN.torso));
const ARM = LEN.ua + LEN.fa - 1;

const plate = (impl: Impl, at: 'hand' | 'sh' | 'hip' = 'hand'): Eq[] =>
  impl === 'bar' ? [{ k: 'plate', at, r: 13 }] : impl === 'db' ? [{ k: 'plate', at, r: 7.5, kind: 'db' }] : impl === 'kb' ? [{ k: 'plate', at, r: 8, kind: 'kb' }] : [];

/** Cojín del respaldo siguiendo el torso. */
const backPad = (hip: V, sh: V, extra = 0): Eq => {
  const d = unitV(hip, sh);
  const back: V = [d[1], -d[0]];
  const a = add(add(hip, mul(d, -8)), mul(back, 14));
  const b = add(add(sh, mul(d, 14 + extra)), mul(back, 14));
  return { k: 'pad', x1: a[0], y1: a[1], x2: b[0], y2: b[1], w: 9 };
};
const seatPad = (hip: V, len = 40): Eq[] => [
  { k: 'pad', x1: hip[0] - 26, y1: hip[1] + 14, x2: hip[0] - 26 + len, y2: hip[1] + 14, w: 9 },
  { k: 'line', a: [hip[0] - 8, hip[1] + 18], b: [hip[0] - 8, G], w: 4, color: '#59606F' },
];
const cableTo = (pulley: V, follow: 'hand' | 'foot', stackX = 172, stackTop = 30): Eq[] => [
  { k: 'stack', x: stackX, top: stackTop, w: 18, follow, gain: 0.8 },
  { k: 'line', a: follow, b: pulley, w: 1.4, color: '#C9D0E0' },
  { k: 'pulley', at: pulley },
  { k: 'line', a: pulley, b: [stackX + 4, pulley[1] > 100 ? pulley[1] : stackTop], w: 1.4, color: '#C9D0E0', z: 'back' },
];

/* ───────── Press horizontal (banca) ───────── */
export function benchPress(o: { impl?: Impl; incline?: number; smith?: boolean; decline?: boolean; floor?: boolean } = {}): Anim {
  const impl = o.impl ?? 'bar';
  const inc = o.incline ?? 0;
  const hip: V = [106, o.floor ? 174 : 132];
  const torso = 270 - inc;
  const sh = shOf(hip, torso);
  const d = unitV(hip, sh);
  const front: V = [-d[1], d[0]];
  const C = lerpP(hip, sh, 0.72);
  const handB = add(C, mul(front, 13.5));
  const handA: V = [sh[0] + 6, sh[1] - ARM + 1];
  const eq: Eq[] = [];
  if (o.floor) {
    // en el suelo: sin banco
  } else if (inc === 0) {
    eq.push({ k: 'pad', x1: 34, y1: 146, x2: 126, y2: 146, w: 9 }, { k: 'line', a: [44, 150], b: [44, G], w: 4, color: '#59606F' }, { k: 'line', a: [116, 150], b: [116, G], w: 4, color: '#59606F' });
  } else {
    eq.push(backPad(hip, sh, 4), ...seatPad(hip, 44), { k: 'line', a: [sh[0] - 10, sh[1] + 24], b: [sh[0] - 14, G], w: 4, color: '#59606F' });
  }
  if (o.smith) eq.push({ k: 'line', a: [handA[0] - 2, 20], b: [handA[0] - 2, G], w: 2, color: '#59606F' }, { k: 'line', a: [handA[0] + 22, 20], b: [handA[0] + 22, G], w: 2, color: '#59606F' });
  eq.push(...plate(impl));
  return { A: { hip, sh, hand: handA, foot: [136, 178] }, B: { hip, sh, hand: handB, foot: [136, 178] }, eq, elbow: [1, 0.3], knee: [0.3, -1] };
}

/* ───────── Press en máquina sentado ───────── */
export function machinePress(o: { kind: 'chest' | 'incline' | 'shoulder' }): Anim {
  const hip: V = [92, 132];
  const torso = o.kind === 'incline' ? 200 : 188;
  const sh = shOf(hip, torso);
  let handA: V;
  let handB: V;
  if (o.kind === 'chest') {
    handB = [sh[0] + 17, sh[1] + 10];
    handA = [sh[0] + ARM - 2, sh[1] + 6];
  } else if (o.kind === 'incline') {
    handB = [sh[0] + 15, sh[1] + 2];
    handA = [sh[0] + 30, sh[1] - 37];
  } else {
    handB = [sh[0] + 9, sh[1] - 3];
    handA = [sh[0] + 5, sh[1] - ARM + 2];
  }
  const eq: Eq[] = [
    backPad(hip, sh, 4),
    ...seatPad(hip, 44),
    { k: 'stack', x: 176, top: 40, w: 18, follow: 'hand', gain: 0.8 },
    { k: 'line', a: 'hand', b: [150, o.kind === 'shoulder' ? 100 : 148], w: 3, color: '#8E97AB' },
    { k: 'circle', at: [150, o.kind === 'shoulder' ? 100 : 148], r: 3.5, color: '#A9B1C2' },
    { k: 'line', a: [150, o.kind === 'shoulder' ? 100 : 148], b: [176, o.kind === 'shoulder' ? 100 : 148], w: 1.4, color: '#C9D0E0', z: 'back' },
  ];
  const top = o.kind === 'shoulder';
  return { A: { hip, sh, hand: top ? handB : handA, foot: [124, 178] }, B: { hip, sh, hand: top ? handA : handB, foot: [124, 178] }, eq, elbow: [-0.2, 1], knee: [0.3, -1] };
}

/* ───────── Remo sentado (polea / máquina) ───────── */
export function seatedRow(o: { machine?: boolean } = {}): Anim {
  const hip: V = [78, 134];
  const shA = shOf(hip, 160);
  const shB = shOf(hip, 186);
  const handA: V = [shA[0] + ARM - 3, shA[1] + 12];
  const handB: V = [hip[0] + 28, hip[1] - 16];
  const eq: Eq[] = [
    ...seatPad(hip, 40),
    { k: 'rect', x: 134, y: 160, w: 16, h: 24, color: '#4A5060', r: 2 },
    ...cableTo([166, 146], 'hand', 174, 40),
  ];
  if (o.machine) eq.push({ k: 'pad', x1: hip[0] + 24, y1: hip[1] - 48, x2: hip[0] + 24, y2: hip[1] - 20, w: 8 });
  return { A: { hip, sh: shA, hand: handA, foot: [131, 177] }, B: { hip, sh: shB, hand: handB, foot: [131, 177] }, eq, elbow: [-1, 0.3], knee: [0.2, -1] };
}

/* ───────── Jalón al pecho ───────── */
export function pulldown(): Anim {
  const hip: V = [92, 132];
  const sh = shOf(hip, 192);
  const handA: V = [sh[0] + 10, sh[1] - ARM + 3];
  const handB: V = [sh[0] + 17, sh[1] + 3];
  const pulley: V = [118, 14];
  const eq: Eq[] = [
    ...seatPad(hip, 44),
    { k: 'pad', x1: 112, y1: 126, x2: 126, y2: 122, w: 7 },
    { k: 'line', a: pulley, b: [178, 14], w: 1.4, color: '#C9D0E0', z: 'back' },
    { k: 'stack', x: 172, top: 14, w: 18, follow: 'hand', gain: 0.8 },
    { k: 'line', a: 'hand', b: pulley, w: 1.4, color: '#C9D0E0' },
    { k: 'pulley', at: pulley },
    { k: 'circle', at: 'hand', r: 3.2, color: '#C9D0E0' },
  ];
  return { A: { hip, sh, hand: handA, foot: [122, 178] }, B: { hip, sh, hand: handB, foot: [122, 178] }, eq, elbow: [-1, 0.5], knee: [0.3, -1] };
}

/* ───────── Dominadas / chin-ups ───────── */
export function pullup(o: { assist?: boolean } = {}): Anim {
  const hand: V = [100, 22];
  const shA: V = [100, hand[1] + ARM - 1];
  const shB: V = [97, hand[1] + 17];
  const eq: Eq[] = [
    { k: 'line', a: [60, 22], b: [150, 22], w: 4, color: '#8E97AB' },
    { k: 'line', a: [150, 22], b: [150, G], w: 4, color: '#59606F', z: 'back' },
    { k: 'line', a: [60, 22], b: [60, G], w: 4, color: '#59606F', z: 'back' },
  ];
  if (o.assist) eq.push({ k: 'pad', x1: 92, y1: 156, x2: 116, y2: 156, w: 7 });
  return {
    A: { sh: shA, torso: 186, hand, leg: [18, -60] },
    B: { sh: shB, torso: 192, hand, leg: [18, -60] },
    eq, elbow: [0.4, 1],
  };
}

/* ───────── Curl ───────── */
export function curl(o: { impl?: Impl; mode?: 'stand' | 'preacher' | 'cable' } = {}): Anim {
  const impl = o.impl ?? 'bar';
  if (o.mode === 'preacher') {
    const hip: V = [84, 132];
    const sh = shOf(hip, 176);
    const eq: Eq[] = [
      ...seatPad(hip, 44),
      { k: 'pad', x1: sh[0] + 8, y1: sh[1] + 10, x2: sh[0] + 34, y2: sh[1] + 46, w: 8 },
      { k: 'line', a: [sh[0] + 22, sh[1] + 36], b: [sh[0] + 30, G], w: 4, color: '#59606F', z: 'back' },
      ...plate(impl),
    ];
    return { A: { hip, sh, arm: [50, 50], foot: [118, 178] }, B: { hip, sh, arm: [50, 172], foot: [118, 178] }, eq, knee: [0.3, -1] };
  }
  const hip: V = [100, 106];
  const eq: Eq[] = [...plate(impl)];
  if (o.mode === 'cable') eq.push(...cableTo([92, 170], 'hand', 172, 40));
  return {
    A: { hip, torso: 180, arm: [3, 5], foot: [102, 178] },
    B: { hip, torso: 180, arm: [10, 160], foot: [102, 178] },
    eq, knee: [1, 0],
  };
}

/* ───────── Tríceps ───────── */
export function triceps(o: { mode: 'pushdown' | 'overhead' | 'skull'; impl?: Impl }): Anim {
  const impl = o.impl ?? 'db';
  if (o.mode === 'skull') {
    const base = benchPress({ impl, incline: 0 });
    const sh = base.A.sh as V;
    return { A: { hip: base.A.hip, sh, arm: [180, 180], foot: [136, 178] }, B: { hip: base.A.hip, sh, arm: [180, -78], foot: [136, 178] }, eq: base.eq, knee: [0.3, -1] };
  }
  if (o.mode === 'overhead') {
    return { A: { hip: [100, 106], torso: 180, arm: [180, 180], foot: [102, 178] }, B: { hip: [100, 106], torso: 180, arm: [180, -62], foot: [102, 178] }, eq: plate(impl), knee: [1, 0] };
  }
  const pulley: V = [118, 12];
  return {
    A: { hip: [100, 106], torso: 174, arm: [4, 98], foot: [102, 178] },
    B: { hip: [100, 106], torso: 174, arm: [4, 4], foot: [102, 178] },
    eq: [{ k: 'stack', x: 172, top: 12, w: 18, follow: 'hand', gain: 0.8 }, { k: 'line', a: pulley, b: [176, 12], w: 1.4, color: '#C9D0E0', z: 'back' }, { k: 'line', a: 'hand', b: pulley, w: 1.4, color: '#C9D0E0' }, { k: 'pulley', at: pulley }, { k: 'circle', at: 'hand', r: 3, color: '#C9D0E0' }],
    knee: [1, 0],
  };
}

/* ───────── Sentadilla ───────── */
export function squat(o: { mode?: 'back' | 'front' | 'goblet' | 'bw' | 'smith' | 'hack'; impl?: Impl } = {}): Anim {
  const mode = o.mode ?? 'back';
  const foot: V = [104, 178];
  const hipA: V = [101, 107];
  const hipB: V = mode === 'hack' ? [80, 140] : [74, 142];
  const torsoA = 180;
  const torsoB = mode === 'hack' ? 164 : mode === 'goblet' || mode === 'front' ? 160 : 148;
  const shB = shOf(hipB, torsoB);
  const shA = shOf(hipA, torsoA);
  const keyArms = (S: V): Partial<Key> => {
    if (mode === 'back' || mode === 'smith' || mode === 'hack') return { arm: [-30, 150] };
    if (mode === 'bw') return { arm: [90, 90] };
    return { hand: [S[0] + 17, S[1] + 8] };
  };
  const eq: Eq[] = [];
  if (mode === 'back') eq.push({ k: 'plate', at: 'sh', r: 12 });
  if (mode === 'front') eq.push({ k: 'plate', at: 'hand', r: 12 });
  if (mode === 'goblet') eq.push({ k: 'plate', at: 'hand', r: 7.5, kind: 'kb' });
  if (mode === 'smith') eq.push({ k: 'line', a: [hipA[0] - 6, 20], b: [hipA[0] - 6, G], w: 2, color: '#59606F', z: 'back' }, { k: 'plate', at: 'sh', r: 12 });
  if (mode === 'hack') eq.push({ k: 'line', a: [74, G], b: [100, 44], w: 5, color: '#59606F', z: 'back' }, { k: 'pad', x1: 76, y1: 170, x2: 98, y2: 58, w: 8 }, { k: 'rect', x: 92, y: 176, w: 40, h: 8, color: '#4A5060' });
  return {
    A: { hip: hipA, torso: torsoA, foot, ...keyArms(shA) },
    B: { hip: hipB, torso: torsoB, foot, ...keyArms(shB) },
    eq, knee: [1, -0.1], elbow: [-0.3, 1],
  };
}

/* ───────── Bisagra de cadera (peso muerto, RDL, swing…) ───────── */
export function hinge(o: { mode: 'deadlift' | 'rdl' | 'trap' | 'swing' | 'gm' | 'single'; impl?: Impl }): Anim {
  const foot: V = [104, 178];
  const standHip: V = [101, 107];
  if (o.mode === 'swing') {
    const hipB: V = [80, 122];
    const shB = shOf(hipB, 128);
    return {
      A: { hip: standHip, torso: 180, arm: [90, 90], foot },
      B: { hip: hipB, sh: shB, arm: [14, 8], foot },
      eq: [{ k: 'plate', at: 'hand', r: 8, kind: 'kb' }], knee: [1, 0],
    };
  }
  if (o.mode === 'gm') {
    const hipB: V = [80, 114];
    return { A: { hip: standHip, torso: 180, arm: [-25, 150], foot }, B: { hip: hipB, torso: 118, arm: [-25, 150], foot }, eq: [{ k: 'plate', at: 'sh', r: 12 }], knee: [1, 0] };
  }
  if (o.mode === 'single') {
    const hipB: V = [100, 118];
    return { A: { hip: standHip, torso: 180, arm: [0, 0], foot, foot2: [102, 178] }, B: { hip: hipB, torso: 98, arm: [0, 2], foot, leg2: [-104, -104] }, eq: [], knee: [1, 0] };
  }
  const deep = o.mode === 'deadlift';
  const hipB: V = o.mode === 'rdl' ? [82, 113] : o.mode === 'trap' ? [80, 140] : [76, 146];
  const torsoB = o.mode === 'rdl' ? 120 : o.mode === 'trap' ? 142 : 130;
  const shB = shOf(hipB, torsoB);
  const impl = o.impl ?? 'bar';
  const handA: V = [standHip[0] + 3, standHip[1] + 4];
  const handB: V = [shB[0] - (o.mode === 'trap' ? 2 : 1), shB[1] + ARM];
  void deep;
  return {
    A: { hip: standHip, torso: 180, hand: handA, foot },
    B: { hip: hipB, sh: shB, hand: handB, foot },
    eq: plate(impl === 'db' ? 'db' : 'bar'), knee: [1, -0.1], elbow: [-0.4, 0.4],
  };
}

/* ───────── Zancada / búlgara ───────── */
export function lunge(o: { bulgarian?: boolean; impl?: Impl } = {}): Anim {
  const front: V = [o.bulgarian ? 132 : 126, 178];
  const rear: V = o.bulgarian ? [56, 144] : [70, 168];
  const hipA: V = [100, o.bulgarian ? 114 : 112];
  const hipB: V = [100, o.bulgarian ? 146 : 142];
  const eq: Eq[] = [...plate(o.impl ?? 'none')];
  if (o.bulgarian) eq.push({ k: 'pad', x1: 38, y1: 148, x2: 70, y2: 148, w: 8 }, { k: 'line', a: [50, 152], b: [50, G], w: 4, color: '#59606F', z: 'back' });
  return {
    A: { hip: hipA, torso: 180, foot: front, foot2: rear, arm: [0, 0] },
    B: { hip: hipB, torso: 180, foot: front, foot2: rear, arm: [0, 0] },
    eq, knee: [1, 0], knee2: [-0.4, 1], elbow: [0, 1],
  };
}

/* ───────── Prensa de piernas ───────── */
export function legPress(): Anim {
  const hip: V = [66, 146];
  const sh = shOf(hip, 226);
  const a = 125;
  const ankleA = add(hip, mul(dir(a), 70));
  const ankleB = add(hip, mul(dir(a), 44));
  const perp: V = [dir(a)[1], -dir(a)[0]];
  const platePos = (ank: V) => add(ank, mul(dir(a), 7));
  const eqPlat = (ank: V) => {
    const c = platePos(ank);
    return { x1: c[0] - perp[0] * 22, y1: c[1] - perp[1] * 22, x2: c[0] + perp[0] * 22, y2: c[1] + perp[1] * 22 };
  };
  void eqPlat;
  const eq: Eq[] = [
    { k: 'line', a: [56, 154], b: [170, 70], w: 4, color: '#59606F', z: 'back' },
    backPad(hip, sh, 2),
    { k: 'pad', x1: hip[0] - 10, y1: hip[1] + 14, x2: hip[0] + 14, y2: hip[1] + 14, w: 9 },
    { k: 'rod', at: 'foot', ang: -125 + 90, len: 46, w: 6, off: -9 },
  ];
  return {
    A: { hip, sh, foot: ankleA, fa: -125, arm: [20, 55] },
    B: { hip, sh, foot: ankleB, fa: -125, arm: [20, 55] },
    eq, knee: [0, -1],
  };
}

/* ───────── Extensión / curl femoral en máquina ───────── */
export function legExtension(): Anim {
  const hip: V = [82, 132];
  const sh = shOf(hip, 186);
  const eq: Eq[] = [backPad(hip, sh, 2), ...seatPad(hip, 44), { k: 'circle', at: 'foot', r: 4.5, color: '#3B4150' }, { k: 'line', a: 'foot', b: [112, 150], w: 3, color: '#8E97AB' }, { k: 'circle', at: [112, 150], r: 3, color: '#A9B1C2' }];
  return { A: { hip, sh, leg: [90, 2], arm: [20, 60] }, B: { hip, sh, leg: [90, 84], arm: [20, 60] }, eq };
}
export function legCurl(o: { lying?: boolean } = {}): Anim {
  if (o.lying) {
    const hip: V = [112, 132];
    const sh = shOf(hip, 90);
    const eq: Eq[] = [{ k: 'pad', x1: 36, y1: 146, x2: 172, y2: 146, w: 9 }, { k: 'line', a: [46, 150], b: [46, G], w: 4, color: '#59606F' }, { k: 'line', a: [160, 150], b: [160, G], w: 4, color: '#59606F' }, { k: 'circle', at: 'foot', r: 4.5, color: '#3B4150' }];
    return { A: { hip, sh, leg: [-90, -92], arm: [90, 100] }, B: { hip, sh, leg: [-90, -165], arm: [90, 100] }, eq };
  }
  const hip: V = [82, 132];
  const sh = shOf(hip, 186);
  const eq: Eq[] = [backPad(hip, sh, 2), ...seatPad(hip, 44), { k: 'pad', x1: 100, y1: 122, x2: 112, y2: 118, w: 6 }, { k: 'circle', at: 'foot', r: 4.5, color: '#3B4150' }];
  return { A: { hip, sh, leg: [90, 82], arm: [20, 60] }, B: { hip, sh, leg: [90, 6], arm: [20, 60] }, eq };
}

/* ───────── Gemelos ───────── */
export function calf(o: { seated?: boolean; machine?: boolean } = {}): Anim {
  if (o.seated) {
    const hipS: V = [84, 120];
    return {
      A: { hip: hipS, torso: 180, foot: [124, 178], arm: [20, 60] },
      B: { hip: hipS, torso: 180, foot: [124, 166], arm: [20, 60] },
      eq: [{ k: 'pad', x1: 90, y1: 126, x2: 118, y2: 120, w: 8 }, { k: 'rect', x: 108, y: 176, w: 40, h: 8, color: '#4A5060', r: 2 }, { k: 'plate', at: 'hip', r: 0.1 }], knee: [0.2, -1],
    };
  }
  const eq: Eq[] = o.machine ? [{ k: 'pad', x1: 90, y1: 38, x2: 112, y2: 38, w: 8 }] : [];
  return {
    A: { hip: [100, 106], torso: 180, foot: [102, 178], arm: [4, 6] },
    B: { hip: [100, 94], torso: 180, foot: [102, 166], arm: [4, 6] },
    eq: [...eq, { k: 'rect', x: 94, y: 176, w: 34, h: 8, color: '#4A5060', r: 2 }], knee: [1, 0],
  };
}

/* ───────── Hip thrust / puente ───────── */
export function hipThrust(o: { bench?: boolean; impl?: Impl } = {}): Anim {
  const bench = o.bench ?? true;
  const S: V = bench ? [46, 132] : [46, 174];
  const hipA: V = bench ? [90, 150] : [94, 174];
  const hipB: V = bench ? [90, 122] : [88, 148];
  const eq: Eq[] = [];
  if (bench) eq.push({ k: 'pad', x1: 18, y1: 146, x2: 64, y2: 146, w: 9 }, { k: 'line', a: [28, 150], b: [28, G], w: 4, color: '#59606F' }, { k: 'line', a: [56, 150], b: [56, G], w: 4, color: '#59606F' });
  eq.push(...plate(o.impl ?? 'none', 'hip'));
  const arm: [number, number] = bench ? [60, 60] : [96, 96];
  return { A: { hip: hipA, sh: S, foot: [124, 178], arm }, B: { hip: hipB, sh: S, foot: [124, 178], arm }, eq, knee: [0.4, -1] };
}

/* ───────── Aperturas / fly ───────── */
export function fly(o: { mode: 'deck' | 'cable' | 'bench' }): Anim {
  if (o.mode === 'bench') {
    const base = benchPress({ impl: 'db' });
    const sh = base.A.sh as V;
    return { A: { hip: base.A.hip, sh, arm: [75, 95], foot: [136, 178] }, B: { hip: base.A.hip, sh, arm: [180, 180], foot: [136, 178] }, eq: [...(base.eq ?? []).filter((e) => e.k !== 'plate'), { k: 'plate', at: 'hand', r: 7.5, kind: 'db' }], knee: [0.3, -1] };
  }
  if (o.mode === 'cable') {
    return {
      A: { hip: [100, 106], torso: 172, arm: [-110, -110], foot: [102, 178] },
      B: { hip: [100, 106], torso: 172, arm: [38, 30], foot: [102, 178] },
      eq: [{ k: 'stack', x: 6, top: 20, w: 18, follow: 'hand', gain: 0.8 }, { k: 'pulley', at: [40, 24] }, { k: 'line', a: 'hand', b: [40, 24], w: 1.4, color: '#C9D0E0' }, { k: 'line', a: [40, 24], b: [24, 24], w: 1.4, color: '#C9D0E0', z: 'back' }],
      knee: [1, 0],
    };
  }
  const hip: V = [92, 132];
  const sh = shOf(hip, 186);
  return {
    A: { hip, sh, arm: [-82, 180], foot: [124, 178] },
    B: { hip, sh, arm: [84, 180], foot: [124, 178] },
    eq: [backPad(hip, sh, 4), ...seatPad(hip, 44), { k: 'line', a: 'elbow', b: 'hand', w: 8, color: '#3B4150' }, { k: 'line', a: 'elbow', b: [sh[0] + 6, sh[1] - 50], w: 2.4, color: '#8E97AB' }, { k: 'circle', at: [sh[0] + 6, sh[1] - 50], r: 3.5, color: '#A9B1C2' }, { k: 'stack', x: 176, top: 40, w: 18, follow: 'hand', gain: 0.6 }],
    knee: [0.3, -1],
  };
}

/* ───────── Elevaciones frontales ───────── */
export function frontRaise(o: { impl?: Impl } = {}): Anim {
  return { A: { hip: [100, 106], torso: 180, arm: [4, 6], foot: [102, 178] }, B: { hip: [100, 106], torso: 180, arm: [92, 92], foot: [102, 178] }, eq: plate(o.impl ?? 'db'), knee: [1, 0] };
}

/* ───────── Press vertical de pie / sentado con mancuernas ───────── */
export function overheadPress(o: { impl?: Impl; seated?: boolean } = {}): Anim {
  const impl = o.impl ?? 'db';
  if (o.seated) {
    const hip: V = [92, 132];
    const sh = shOf(hip, 184);
    return {
      A: { hip, sh, hand: [sh[0] + 8, sh[1] - 4], foot: [124, 178] },
      B: { hip, sh, hand: [sh[0] + 4, sh[1] - ARM + 2], foot: [124, 178] },
      eq: [backPad(hip, sh, 6), ...seatPad(hip, 44), ...plate(impl)], elbow: [-0.2, 1], knee: [0.3, -1],
    };
  }
  const hip: V = [100, 106];
  const sh = shOf(hip, 180);
  return {
    A: { hip, sh, hand: [sh[0] + 8, sh[1] - 4], foot: [102, 178] },
    B: { hip, sh, hand: [sh[0] + 4, sh[1] - ARM + 2], foot: [102, 178] },
    eq: plate(impl), elbow: [-0.2, 1], knee: [1, 0],
  };
}

/* ───────── Remo con barra / mancuerna (inclinado) ───────── */
export function bentRow(o: { impl?: Impl; support?: boolean } = {}): Anim {
  const foot: V = [104, 178];
  const hip: V = [80, 116];
  const sh = shOf(hip, 112);
  const handA: V = [sh[0] + 2, sh[1] + ARM - 1];
  const handB: V = [sh[0] - 6, sh[1] + 16];
  const eq: Eq[] = [...plate(o.impl ?? 'bar')];
  if (o.support) eq.push({ k: 'pad', x1: sh[0] + 14, y1: sh[1] - 4, x2: sh[0] + 30, y2: sh[1] + 32, w: 9 }, { k: 'line', a: [sh[0] + 22, sh[1] + 30], b: [sh[0] + 26, G], w: 4, color: '#59606F', z: 'back' });
  return { A: { hip, sh, hand: handA, foot }, B: { hip, sh, hand: handB, foot }, eq, elbow: [-1, 0.2], knee: [1, -0.1] };
}

/* ───────── Face pull / remo alto en polea ───────── */
export function facePull(): Anim {
  const hip: V = [100, 106];
  const sh = shOf(hip, 180);
  const pulley: V = [150, 40];
  return {
    A: { hip, sh, hand: [sh[0] + 46, sh[1] + 2], foot: [102, 178] },
    B: { hip, sh, hand: [sh[0] + 6, sh[1] - 4], foot: [102, 178] },
    eq: [{ k: 'stack', x: 172, top: 30, w: 18, follow: 'hand', gain: 0.8 }, { k: 'pulley', at: pulley }, { k: 'line', a: 'hand', b: pulley, w: 1.4, color: '#C9D0E0' }, { k: 'line', a: pulley, b: [176, 40], w: 1.4, color: '#C9D0E0', z: 'back' }],
    elbow: [-0.1, -1], knee: [1, 0],
  };
}

/* ───────── Flexiones y variantes ───────── */
export function pushup(o: { mode?: 'normal' | 'diamond' | 'pike'; feetUp?: boolean } = {}): Anim {
  if (o.mode === 'pike') {
    const foot: V = [52, 172];
    const hand: V = [128, 181];
    return {
      A: { hip: [80, 104], sh: [108, 142], hand, foot },
      B: { hip: [88, 114], sh: [123, 154], hand, foot },
      eq: [], elbow: [-1, -0.2], knee: [1, -0.3],
    };
  }
  if (o.feetUp) {
    const foot: V = [42, 146];
    const hand: V = [152, 181];
    return {
      A: { body: 6.8, foot, hand },
      B: { body: -8, foot, hand },
      eq: [{ k: 'pad', x1: 16, y1: 152, x2: 62, y2: 152, w: 8 }, { k: 'line', a: [26, 156], b: [26, G], w: 4, color: '#59606F' }, { k: 'line', a: [54, 156], b: [54, G], w: 4, color: '#59606F' }],
      elbow: [-1, -0.3],
    };
  }
  const foot: V = [40, 170];
  const hand: V = [152, 181];
  return { A: { body: 19, foot, hand }, B: { body: 7, foot, hand }, eq: [], elbow: [-1, -0.3] };
}

export function plank(): Anim {
  return { A: { body: 7, foot: [30, 170], arm: [0, 90] }, B: { body: 7.6, foot: [30, 170], arm: [0, 90] }, eq: [] };
}

/* ───────── Fondos en paralelas / banco ───────── */
export function dips(o: { bench?: boolean } = {}): Anim {
  if (o.bench) {
    const hand: V = [100, 128];
    return {
      A: { sh: [92, 80], hip: [96, 128], hand, foot: [152, 178] },
      B: { sh: [90, 106], hip: [94, 152], hand, foot: [152, 178] },
      eq: [{ k: 'pad', x1: 70, y1: 133, x2: 120, y2: 133, w: 8 }, { k: 'line', a: [78, 137], b: [78, G], w: 4, color: '#59606F' }],
      elbow: [-1, 0.2], knee: [0.3, -1],
    };
  }
  const hand: V = [100, 100];
  return {
    A: { sh: [100, 52], hip: [100, 98], hand, leg: [-6, -45], leg2: [-6, -48] },
    B: { sh: [100, 80], hip: [97, 126], hand, leg: [-6, -45], leg2: [-6, -48] },
    eq: [{ k: 'line', a: [88, 100], b: [124, 100], w: 4, color: '#8E97AB' }, { k: 'line', a: [124, 100], b: [124, G], w: 4, color: '#59606F', z: 'back' }],
    elbow: [-1, 0.3],
  };
}

/* ───────── Abdominales ───────── */
export function crunch(o: { mode: 'floor' | 'machine' | 'cable' | 'legraise' }): Anim {
  if (o.mode === 'floor') {
    const hip: V = [112, 174];
    return { A: { hip, torso: 270, hand: [60, 156], foot: [140, 178] }, B: { hip, torso: 238, hand: [62, 130], foot: [140, 178] }, eq: [], elbow: [0, -1], knee: [0.3, -1] };
  }
  if (o.mode === 'machine') {
    const hip: V = [92, 132];
    const shA = shOf(hip, 184);
    const shB = shOf(hip, 132);
    return { A: { hip, sh: shA, arm: [30, 160], foot: [124, 178] }, B: { hip, sh: shB, arm: [30, 160], foot: [124, 178] }, eq: [backPad(hip, shA, 2), ...seatPad(hip, 44)], knee: [0.3, -1] };
  }
  if (o.mode === 'cable') {
    const hip: V = [92, 146];
    const pulley: V = [96, 10];
    return {
      A: { hip, torso: 178, arm: [30, 165], leg: [0, -90] },
      B: { hip, torso: 128, arm: [30, 165], leg: [0, -90] },
      eq: [{ k: 'stack', x: 172, top: 10, w: 18, follow: 'hand', gain: 0.8 }, { k: 'line', a: pulley, b: [176, 10], w: 1.4, color: '#C9D0E0', z: 'back' }, { k: 'pulley', at: pulley }, { k: 'line', a: 'hand', b: pulley, w: 1.4, color: '#C9D0E0' }],
    };
  }
  const hand: V = [100, 22];
  return {
    A: { sh: [100, hand[1] + ARM - 1], torso: 184, hand, leg: [8, -20] },
    B: { sh: [100, hand[1] + ARM - 1], torso: 192, hand, leg: [92, 100] },
    eq: [{ k: 'line', a: [60, 22], b: [150, 22], w: 4, color: '#8E97AB' }, { k: 'line', a: [150, 22], b: [150, G], w: 4, color: '#59606F', z: 'back' }, { k: 'line', a: [60, 22], b: [60, G], w: 4, color: '#59606F', z: 'back' }],
    elbow: [0.3, 1],
  };
}

/* ───────── Hiperextensión ───────── */
export function backExtension(): Anim {
  const hip: V = [98, 100];
  const shA = [hip[0] + 46 * Math.sin((28 * Math.PI) / 180), hip[1] + 46 * Math.cos((28 * Math.PI) / 180)] as V;
  const shB = [hip[0] + 46 * Math.sin((96 * Math.PI) / 180), hip[1] + 46 * Math.cos((96 * Math.PI) / 180)] as V;
  return {
    A: { hip, sh: shA, leg: [-82, -82], arm: [28, 28] },
    B: { hip, sh: shB, leg: [-82, -82], arm: [100, 100] },
    eq: [
      { k: 'pad', x1: 82, y1: 118, x2: 116, y2: 118, w: 8 },
      { k: 'line', a: [92, 122], b: [78, G], w: 4, color: '#59606F' },
      { k: 'line', a: [112, 122], b: [124, G], w: 4, color: '#59606F' },
      { k: 'pad', x1: 24, y1: 112, x2: 40, y2: 112, w: 7 },
      { k: 'line', a: [32, 116], b: [28, G], w: 4, color: '#59606F' },
    ],
  };
}

/* ───────── Frontales ───────── */
export function lateral(o: { impl?: Impl; mode?: 'raise' | 'rear' | 'pullapart' } = {}): Anim {
  const mode = o.mode ?? 'raise';
  const plateEq: Eq[] = o.impl === 'none' ? [] : [{ k: 'plate', at: 'hand', r: 7, kind: 'db' }];
  if (mode === 'rear') return { view: 'front', A: { arm: [12, 14], leg: [4, 3] }, B: { arm: [88, 70], leg: [4, 3] }, eq: plateEq };
  if (mode === 'pullapart') return { view: 'front', A: { arm: [88, 88], leg: [4, 3] }, B: { arm: [94, 60], leg: [4, 3] }, eq: [] };
  return { view: 'front', A: { arm: [8, 6], leg: [4, 3] }, B: { arm: [88, 80], leg: [4, 3] }, eq: plateEq };
}
export function hipAbduction(o: { adduction?: boolean } = {}): Anim {
  const open: [number, number] = [36, 36];
  const closed: [number, number] = [6, 6];
  return { view: 'front', A: { arm: [14, 14], leg: o.adduction ? open : closed }, B: { arm: [14, 14], leg: o.adduction ? closed : open }, eq: [] };
}

/* ───────── Patada de glúteo / kickback ───────── */
export function kickback(): Anim {
  return {
    A: { hip: [100, 108], torso: 132, arm: [55, 90], foot: [104, 178], leg2: [25, -35] },
    B: { hip: [100, 108], torso: 132, arm: [55, 90], foot: [104, 178], leg2: [-66, -70] },
    eq: [{ k: 'pad', x1: 150, y1: 70, x2: 150, y2: 110, w: 9 }, { k: 'line', a: [150, 112], b: [150, G], w: 4, color: '#59606F', z: 'back' }],
    knee: [1, -0.1],
  };
}

/* ───────── Remo invertido (TRX/anillas) ───────── */
export function invertedRow(): Anim {
  const foot: V = [40, 172];
  const hand: V = [150, 70];
  return {
    A: { body: 30, foot, hand },
    B: { body: 52, foot, hand },
    eq: [{ k: 'line', a: [150, 8], b: 'hand', w: 1.6, color: '#C9D0E0' }, { k: 'line', a: [136, 8], b: [164, 8], w: 4, color: '#8E97AB' }],
    elbow: [-1, 0.6],
  };
}

/* ───────── Press landmine ───────── */
export function landmine(): Anim {
  return {
    A: { hip: [100, 106], torso: 174, hand: [118, 62], foot: [128, 178], foot2: [76, 178] },
    B: { hip: [100, 106], torso: 176, hand: [132, 6], foot: [128, 178], foot2: [76, 178] },
    eq: [{ k: 'line', a: [20, 172], b: 'hand', w: 3.2, color: '#8E97AB' }, { k: 'plate', at: 'hand', r: 5, kind: 'db' }],
    knee: [1, 0], elbow: [-0.3, 1],
  };
}

/* ───────── Superman ───────── */
export function superman(): Anim {
  const hip: V = [100, 172];
  return {
    A: { hip, torso: 90, arm: [90, 90], leg: [-90, -90] },
    B: { hip, sh: [100 + 45, 172 - 8], arm: [100, 100], leg: [-98, -98] },
    eq: [],
  };
}

/* ───────── Extensión de tríceps en máquina sentado ───────── */
export function seatedTriceps(): Anim {
  const hip: V = [92, 132];
  const sh = shOf(hip, 186);
  return {
    A: { hip, sh, arm: [14, 14], foot: [124, 178] },
    B: { hip, sh, arm: [14, 168], foot: [124, 178] },
    eq: [backPad(hip, sh, 4), ...seatPad(hip, 44), { k: 'pad', x1: sh[0] + 14, y1: sh[1] + 22, x2: sh[0] + 34, y2: sh[1] + 22, w: 7 }],
    knee: [0.3, -1],
  };
}

/* ───────── Elevación de talones en prensa / con carga ───────── */
export function calfLoaded(impl: Impl = 'db'): Anim {
  const a = calf({});
  return { ...a, eq: [...(a.eq ?? []), ...plate(impl, 'hand')] };
}

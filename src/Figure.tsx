import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Polygon, Rect, Stop } from 'react-native-svg';
import { Exercise } from './exTypes';
import { Prim, animBounds, ghostLayer, moverArrow, renderAnim } from './render';
import { Anim, V, pingPong } from './rig2';

type Group = { g: string; strong: boolean };

export const muscleGroups = (ex: Pick<Exercise, 'group' | 'hl'>): Group[] => [
  { g: ex.group as string, strong: true },
  ...(ex.hl ?? []).filter((g) => g !== ex.group).map((g) => ({ g: g as string, strong: false })),
];

type Props = {
  anim: Anim;
  groups: Group[];
  size?: number;
  playing?: boolean;
  periodMs?: number;
  still?: number;
  /** Texto que se muestra sobre la animación según la fase (A→B y B→A). */
  captions?: { ab: string; ba: string };
  arrows?: boolean;
  /** Músculo que trabaja (se muestra como etiqueta). */
  label?: string;
};

// Caché de fotogramas fijos (miniaturas): se calculan una sola vez por animación.
const stillCache = new WeakMap<Anim, Map<string, Prim[]>>();
function stillPrims(anim: Anim, groups: Group[], t: number): Prim[] {
  let m = stillCache.get(anim);
  if (!m) stillCache.set(anim, (m = new Map()));
  const key = `${t}|${groups.map((g) => g.g + (g.strong ? 1 : 0)).join(',')}`;
  let p = m.get(key);
  if (!p) m.set(key, (p = renderAnim(anim, t, groups)));
  return p;
}

function renderPrims(prims: Prim[]) {
  return prims.map((p, i) => {
    if (p.t === 'poly') return <Polygon key={i} points={p.pts.map((q) => q.join(',')).join(' ')} fill={p.fill} opacity={p.op ?? 1} />;
    if (p.t === 'circle') return <Circle key={i} cx={p.cx} cy={p.cy} r={p.r} fill={p.fill} stroke={p.stroke} strokeWidth={p.sw} opacity={p.op ?? 1} />;
    return <Line key={i} x1={p.x1} y1={p.y1} x2={p.x2} y2={p.y2} stroke={p.stroke} strokeWidth={p.sw} strokeLinecap="round" opacity={p.op ?? 1} />;
  });
}

function Arrow({ from, to }: { from: V; to: V }) {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const d = Math.hypot(dx, dy) || 1;
  const u: V = [dx / d, dy / d];
  const n: V = [-u[1], u[0]];
  const h = 7;
  const tip: V = to;
  const b1: V = [to[0] - u[0] * h + n[0] * h * 0.55, to[1] - u[1] * h + n[1] * h * 0.55];
  const b2: V = [to[0] - u[0] * h - n[0] * h * 0.55, to[1] - u[1] * h - n[1] * h * 0.55];
  return (
    <>
      <Line x1={from[0]} y1={from[1]} x2={to[0] - u[0] * 3} y2={to[1] - u[1] * 3} stroke="#B6F23C" strokeWidth={2.6} strokeLinecap="round" strokeDasharray="1 4.5" opacity={0.95} />
      <Polygon points={`${tip.join(',')} ${b1.join(',')} ${b2.join(',')}`} fill="#B6F23C" opacity={0.95} />
    </>
  );
}

function FigureBase({ anim, groups, size = 220, playing = true, periodMs = 3600, still = 0, captions, arrows, label }: Props) {
  const [t, setT] = useState<number>(still);
  const [phase, setPhase] = useState<'ab' | 'ba'>('ab');
  const lastFrame = useRef(0);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const t0 = Date.now();
    const loop = () => {
      const now = Date.now();
      // ~30 fotogramas por segundo: suficiente para verse fluido y mucho más ligero
      if (now - lastFrame.current >= 32) {
        lastFrame.current = now;
        const el = now - t0;
        setT(pingPong(el, periodMs));
        const p = (el % periodMs) / periodMs < 0.5 ? 'ab' : 'ba';
        setPhase((prev) => (prev === p ? prev : p));
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, periodMs]);

  const bb = useMemo(() => animBounds(anim), [anim]);
  const vb = `${bb.cx - bb.size / 2} ${bb.cy - bb.size / 2} ${bb.size} ${bb.size}`;
  const prims = playing ? renderAnim(anim, t, groups) : stillPrims(anim, groups, still);
  const arrow = useMemo(() => (arrows ? moverArrow(anim) : null), [anim, arrows]);
  const arrowEnds = arrow ? (phase === 'ab' ? arrow : { from: arrow.to, to: arrow.from }) : null;

  return (
    <View style={{ width: size, height: size, borderRadius: Math.max(8, size * 0.06), overflow: 'hidden' }}>
      <Svg width={size} height={size} viewBox={vb}>
        <Defs>
          <LinearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#1C1F26" />
            <Stop offset="1" stopColor="#12141A" />
          </LinearGradient>
        </Defs>
        <Rect x={bb.cx - bb.size / 2 - 200} y={bb.cy - bb.size / 2 - 200} width={bb.size + 400} height={bb.size + 400} fill="url(#bg)" />
        {playing && renderPrims(ghostLayer(anim))}
        {renderPrims(prims)}
        {playing && arrowEnds && <Arrow from={arrowEnds.from} to={arrowEnds.to} />}
      </Svg>
      {playing && !!label && (
        <View style={{ position: 'absolute', left: 8, bottom: 8, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(14,15,18,0.82)', borderRadius: 10, paddingVertical: 4, paddingHorizontal: 9 }}>
          <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: '#FF4D4D' }} />
          <Text style={{ color: '#F2F3F5', fontSize: 11.5, fontWeight: '700' }}>Trabaja: {label}</Text>
        </View>
      )}
      {playing && captions && (
        <View style={{ position: 'absolute', left: 8, right: 8, top: 8, backgroundColor: 'rgba(14,15,18,0.82)', borderRadius: 10, paddingVertical: 6, paddingHorizontal: 10 }}>
          <Text style={{ color: '#B6F23C', fontSize: 10.5, fontWeight: '800', letterSpacing: 0.5 }}>{phase === 'ab' ? 'AHORA' : 'AHORA'}</Text>
          <Text style={{ color: '#F2F3F5', fontSize: 13, fontWeight: '700', lineHeight: 17 }}>{phase === 'ab' ? captions.ab : captions.ba}</Text>
        </View>
      )}
    </View>
  );
}

const Figure = memo(FigureBase, (a, b) =>
  a.anim === b.anim && a.size === b.size && a.playing === b.playing && a.periodMs === b.periodMs && a.still === b.still && a.arrows === b.arrows && a.label === b.label &&
  a.captions?.ab === b.captions?.ab && a.captions?.ba === b.captions?.ba &&
  a.groups.map((g) => g.g + g.strong).join() === b.groups.map((g) => g.g + g.strong).join(),
);
export default Figure;

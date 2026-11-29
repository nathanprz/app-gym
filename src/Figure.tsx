import React, { useEffect, useState } from 'react';
import Svg, { Circle, Line, Rect } from 'react-native-svg';
import { Anim, GROUND, frameAt, pingPong } from './rig';
import { C } from './theme';

type Props = { anim: Anim; size?: number; playing?: boolean; periodMs?: number; still?: 0 | 1 };

export default function Figure({ anim, size = 220, playing = true, periodMs = 3600, still = 0 }: Props) {
  const [t, setT] = useState<number>(still);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const t0 = Date.now();
    const loop = () => {
      setT(pingPong(Date.now() - t0, periodMs));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, periodMs, still]);

  const f = frameAt(anim, playing ? t : still);
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Rect x={0} y={0} width={200} height={200} rx={14} fill="#15171B" />
      <Line x1={6} y1={GROUND + 4} x2={194} y2={GROUND + 4} stroke="#2C2F38" strokeWidth={2} />
      {(anim.props ?? []).map((p, i) =>
        p.k === 'l' ? (
          <Line key={i} x1={p.x1} y1={p.y1} x2={p.x2} y2={p.y2} stroke="#5A5F6E" strokeWidth={p.w ?? 3} strokeLinecap="round" />
        ) : (
          <Circle key={i} cx={p.x} cy={p.y} r={p.r} fill="#5A5F6E" />
        ),
      )}
      {f.segs.map((s, i) => (
        <Line
          key={i}
          x1={s.x1}
          y1={s.y1}
          x2={s.x2}
          y2={s.y2}
          stroke={s.far ? '#7C9A3A' : C.accent}
          strokeWidth={s.w ?? 6}
          strokeLinecap="round"
        />
      ))}
      <Circle cx={f.head.x} cy={f.head.y} r={f.head.r} fill={C.accent} />
      {f.load && (
        <>
          <Circle cx={f.load.x} cy={f.load.y} r={f.load.r} fill="#FF5C5C" />
          <Circle cx={f.load.x} cy={f.load.y} r={2.5} fill="#15171B" />
        </>
      )}
    </Svg>
  );
}

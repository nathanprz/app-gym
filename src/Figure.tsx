import React, { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Line, Polygon, Rect, Stop } from 'react-native-svg';
import { Exercise } from './exTypes';
import { animBounds, renderAnim } from './render';
import { Anim, pingPong } from './rig2';

export const muscleGroups = (ex: Pick<Exercise, 'group' | 'hl'>) => [
  { g: ex.group as string, strong: true },
  ...(ex.hl ?? []).filter((g) => g !== ex.group).map((g) => ({ g: g as string, strong: false })),
];

type Props = {
  anim: Anim;
  groups: { g: string; strong: boolean }[];
  size?: number;
  playing?: boolean;
  periodMs?: number;
  still?: number;
};

export default function Figure({ anim, groups, size = 220, playing = true, periodMs = 3600, still = 0 }: Props) {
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
  }, [playing, periodMs]);

  const bb = useMemo(() => animBounds(anim), [anim]);
  const vb = `${bb.cx - bb.size / 2} ${bb.cy - bb.size / 2} ${bb.size} ${bb.size}`;
  const prims = useMemo(() => renderAnim(anim, playing ? t : still, groups), [anim, groups, playing, t, still]);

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
      {prims.map((p, i) => {
        if (p.t === 'poly') return <Polygon key={i} points={p.pts.map((q) => q.join(',')).join(' ')} fill={p.fill} opacity={p.op ?? 1} />;
        if (p.t === 'circle')
          return <Circle key={i} cx={p.cx} cy={p.cy} r={p.r} fill={p.fill} stroke={p.stroke} strokeWidth={p.sw} opacity={p.op ?? 1} />;
        return <Line key={i} x1={p.x1} y1={p.y1} x2={p.x2} y2={p.y2} stroke={p.stroke} strokeWidth={p.sw} strokeLinecap="round" opacity={p.op ?? 1} />;
      })}
    </Svg>
    </View>
  );
}

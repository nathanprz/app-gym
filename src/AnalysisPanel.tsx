import React, { useMemo } from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Status, fmtRest, liftTrends, restStats } from './analysis';
import { WorkoutLog } from './store';
import { C, s } from './theme';

const STATUS: Record<Status, { label: string; color: string; icon: string }> = {
  nuevo: { label: 'Nuevo', color: C.dim, icon: 'ellipse-outline' },
  subiendo: { label: 'Subiendo', color: C.accent, icon: 'trending-up' },
  estancado: { label: 'Estancado', color: '#F2C94C', icon: 'remove-circle-outline' },
  bajando: { label: 'Bajando', color: C.danger, icon: 'trending-down' },
};

export default function AnalysisPanel({ logs }: { logs: WorkoutLog[] }) {
  const lifts = useMemo(() => liftTrends(logs), [logs]);
  const rest = useMemo(() => restStats(logs), [logs]);

  return (
    <View>
      <Text style={[s.h2, { marginVertical: 8 }]}>Tu fuerza, ejercicio por ejercicio</Text>
      {lifts.map((l) => {
        const st = STATUS[l.status];
        const last = l.sessions.slice(-6);
        const max = Math.max(...last.map((x) => x.top), 1);
        return (
          <View key={l.name} style={s.card}>
            <View style={[s.row, { justifyContent: 'space-between' }]}>
              <Text style={[s.h2, { flex: 1, paddingRight: 8 }]}>{l.name}</Text>
              <View style={[s.row, { gap: 4, backgroundColor: st.color + '22', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 }]}>
                <Ionicons name={st.icon as keyof typeof Ionicons.glyphMap} size={14} color={st.color} />
                <Text style={{ color: st.color, fontWeight: '800', fontSize: 12 }}>{st.label}</Text>
              </View>
            </View>
            <View style={[s.row, { alignItems: 'flex-end', gap: 14, marginTop: 8 }]}>
              <View>
                <Text style={s.dim}>PESO MÁXIMO</Text>
                <Text style={{ color: C.text, fontSize: 22, fontWeight: '800' }}>
                  {l.firstTop} → {l.lastTop} <Text style={{ fontSize: 14, color: C.dim }}>kg</Text>
                </Text>
              </View>
              {l.sessions.length > 1 && (
                <Text style={{ color: l.deltaKg >= 0 ? C.accent : C.danger, fontWeight: '800', marginBottom: 3 }}>
                  {l.deltaKg >= 0 ? '+' : ''}{l.deltaKg.toFixed(1)} kg ({l.deltaPct >= 0 ? '+' : ''}{l.deltaPct.toFixed(0)} %)
                </Text>
              )}
            </View>
            <View style={[s.row, { alignItems: 'flex-end', height: 44, marginTop: 8, gap: 4 }]}>
              {last.map((x, i) => (
                <View key={i} style={{ flex: 1, height: Math.max(5, (x.top / max) * 44), backgroundColor: i === last.length - 1 ? C.accent : C.card2, borderRadius: 4 }} />
              ))}
            </View>
            <Text style={[s.dim, { marginTop: 3, fontSize: 11 }]}>Peso máximo en tus últimas {last.length} sesiones · 1RM estimado {Math.round(l.best1RM)} kg</Text>
            <View style={{ backgroundColor: C.card2, borderRadius: 10, padding: 10, marginTop: 10 }}>
              <Text style={{ color: C.text, lineHeight: 20 }}>{l.advice}</Text>
              {l.nextKg !== null && (
                <Text style={{ color: C.accent, fontWeight: '800', marginTop: 6 }}>Siguiente objetivo: {l.nextKg} kg</Text>
              )}
            </View>
          </View>
        );
      })}

      <Text style={[s.h2, { marginVertical: 8 }]}>Tus descansos</Text>
      <View style={s.card}>
        <View style={[s.row, { gap: 10 }]}>
          {[
            ['Compuestos', rest.compound, '2:00–3:00'],
            ['Aislados', rest.isolation, '1:00–2:00'],
          ].map(([name, v, rec]) => (
            <View key={name as string} style={{ flex: 1, backgroundColor: C.card2, borderRadius: 12, padding: 10 }}>
              <Text style={s.dim}>{(name as string).toUpperCase()}</Text>
              <Text style={{ color: C.accent, fontSize: 24, fontWeight: '800' }}>{fmtRest(v as number | null)}</Text>
              <Text style={{ color: C.dim, fontSize: 11 }}>recomendado {rec as string}</Text>
            </View>
          ))}
        </View>
        <Text style={{ color: C.text, marginTop: 10, lineHeight: 20 }}>{rest.message}</Text>
        {rest.samples > 0 && <Text style={[s.dim, { marginTop: 4, fontSize: 11 }]}>Basado en {rest.samples} descansos medidos entre series.</Text>}
      </View>
    </View>
  );
}

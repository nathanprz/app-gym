import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AnalysisPanel from './AnalysisPanel';
import DataPanel from './DataPanel';
import HabitsPanel from './HabitsPanel';
import { GROUP_NAMES, Group } from './exTypes';
import { BodyEntry, Goal, Habit, WorkoutLog } from './store';
import { monthGrid, monthStats, personalRecords, progressIndex, weeklyVolume, workoutsInDays } from './tools';
import { C, s } from './theme';

type Props = {
  logs: WorkoutLog[];
  onDelete: (id: string) => void;
  body: BodyEntry[];
  onBody: (b: BodyEntry[]) => void;
  goal?: Goal;
  habits: Habit[];
  onHabits: (h: Habit[]) => void;
  onRestored: () => void;
};

type Tab = 'resumen' | 'fuerza' | 'cuerpo' | 'historial';
const TABS: [Tab, string, string][] = [
  ['resumen', 'Resumen', 'grid'],
  ['fuerza', 'Fuerza', 'barbell'],
  ['cuerpo', 'Cuerpo', 'body'],
  ['historial', 'Historial', 'time'],
];

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' });
const kg = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)} t` : `${Math.round(n)} kg`);

function Empty({ text }: { text: string }) {
  return (
    <View style={[s.card, { alignItems: 'center', paddingVertical: 26 }]}>
      <Ionicons name="stats-chart-outline" size={38} color={C.dim} />
      <Text style={[s.dim, { textAlign: 'center', marginTop: 8, lineHeight: 19 }]}>{text}</Text>
    </View>
  );
}

function Delta({ now, before, unit }: { now: number; before: number; unit?: string }) {
  if (!before) return <Text style={s.dim}>—</Text>;
  const pct = ((now - before) / before) * 100;
  return <Text style={{ color: pct >= 0 ? C.accent : '#F2C94C', fontWeight: '800', fontSize: 12 }}>{pct >= 0 ? '+' : ''}{pct.toFixed(0)} %{unit ? ` ${unit}` : ''}</Text>;
}

export default function ProgressScreen({ logs, onDelete, body, onBody, goal, habits, onHabits, onRestored }: Props) {
  const [tab, setTab] = useState<Tab>('resumen');
  const history = useMemo(() => [...logs].sort((a, b) => b.date.localeCompare(a.date)), [logs]);
  const vol = weeklyVolume(logs, 7);
  const idx = progressIndex(logs);
  const thisWeek = workoutsInDays(logs, 7);
  const cal = useMemo(() => monthGrid(logs, 0), [logs]);
  const m0 = monthStats(logs, 0);
  const m1 = monthStats(logs, -1);
  const prs = useMemo(() => personalRecords(logs).slice(0, 12), [logs]);
  const none = !logs.length;

  return (
    <View style={s.screen}>
      <View style={{ paddingHorizontal: 16, paddingTop: 4 }}>
        <Text style={s.h1}>Progreso</Text>
      </View>
      <View style={{ height: 50 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8, alignItems: 'center' }}>
          {TABS.map(([k, label, icon]) => (
            <TouchableOpacity key={k} onPress={() => setTab(k)} style={[s.btnGhost, s.row, { gap: 6, paddingVertical: 9 }, tab === k && { backgroundColor: C.accent }]}>
              <Ionicons name={icon as keyof typeof Ionicons.glyphMap} size={16} color={tab === k ? C.accentText : C.text} />
              <Text style={[s.btnGhostText, tab === k && { color: C.accentText }]}>{label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={s.pad}>
        {tab === 'resumen' &&
          (none ? (
            <Empty text="Termina tu primer entreno y aquí verás tu calendario, tu volumen semanal y cómo vas contra el mes anterior." />
          ) : (
            <>
              <View style={[s.row, { gap: 10, marginBottom: 12 }]}>
                <View style={[s.card, { flex: 1, marginBottom: 0 }]}>
                  <Text style={{ color: C.accent, fontSize: 28, fontWeight: '800' }}>{logs.length}</Text>
                  <Text style={s.dim}>entrenos totales</Text>
                </View>
                <View style={[s.card, { flex: 1, marginBottom: 0 }]}>
                  <Text style={{ color: C.accent, fontSize: 28, fontWeight: '800' }}>{thisWeek}</Text>
                  <Text style={s.dim}>últimos 7 días</Text>
                </View>
              </View>

              <View style={s.card}>
                <Text style={[s.h2, { marginBottom: 8 }]}>{cal.label}</Text>
                <View style={[s.row, { marginBottom: 4 }]}>
                  {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d) => (
                    <Text key={d} style={{ flex: 1, textAlign: 'center', color: C.dim, fontSize: 11, fontWeight: '700' }}>{d}</Text>
                  ))}
                </View>
                {cal.weeks.map((w, i) => (
                  <View key={i} style={[s.row, { marginBottom: 4 }]}>
                    {w.map((c, j) => (
                      <View key={j} style={{ flex: 1, alignItems: 'center' }}>
                        {c.d !== null && (
                          <View style={{ width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: c.trained ? C.accent : 'transparent', borderWidth: c.today ? 1.5 : 0, borderColor: C.accent }}>
                            <Text style={{ color: c.trained ? C.accentText : c.today ? C.accent : C.text, fontWeight: c.trained ? '800' : '500', fontSize: 13 }}>{c.d}</Text>
                          </View>
                        )}
                      </View>
                    ))}
                  </View>
                ))}
                <Text style={[s.dim, { marginTop: 6, fontSize: 12 }]}>Los días en verde son los que entrenaste.</Text>
              </View>

              <View style={s.card}>
                <Text style={[s.h2, { marginBottom: 10 }]}>Este mes contra el anterior</Text>
                {[
                  ['Entrenos', m0.sessions, m1.sessions, `${m0.sessions}`],
                  ['Series', m0.sets, m1.sets, `${m0.sets}`],
                  ['Peso total movido', m0.volume, m1.volume, kg(m0.volume)],
                ].map(([label, a, b, shown]) => (
                  <View key={label as string} style={[s.row, { justifyContent: 'space-between', paddingVertical: 6, borderTopWidth: 1, borderTopColor: C.border }]}>
                    <Text style={s.text}>{label as string}</Text>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={{ color: C.text, fontWeight: '800' }}>{shown as string}</Text>
                      <Delta now={a as number} before={b as number} />
                    </View>
                  </View>
                ))}
              </View>

              <View style={s.card}>
                <Text style={s.h2}>Tu progreso personal</Text>
                {idx ? (
                  <>
                    <Text style={{ color: idx.pct >= 0 ? C.accent : '#F2C94C', fontSize: 28, fontWeight: '800', marginTop: 4 }}>{idx.pct >= 0 ? '+' : ''}{idx.pct.toFixed(0)} %</Text>
                    <Text style={s.dim}>cambio medio de tu fuerza estimada (1RM) desde tu primera sesión, en {idx.n} {idx.n === 1 ? 'ejercicio' : 'ejercicios'}.</Text>
                  </>
                ) : (
                  <Text style={[s.dim, { marginTop: 4 }]}>Aparecerá cuando repitas un ejercicio con al menos 2 semanas de diferencia.</Text>
                )}
                <Text style={[s.dim, { marginTop: 8, lineHeight: 18 }]}>Cada persona responde distinto: compárate con tu punto de partida, no con otros.</Text>
              </View>

              <Text style={[s.h2, { marginVertical: 8 }]}>Series por músculo (últimos 7 días)</Text>
              <View style={s.card}>
                {(Object.keys(GROUP_NAMES) as Group[]).map((g) => {
                  const n = vol[g] ?? 0;
                  const color = n === 0 ? C.border : n < 10 ? '#F2C94C' : n <= 20 ? C.accent : C.danger;
                  return (
                    <View key={g} style={{ marginBottom: 8 }}>
                      <View style={[s.row, { justifyContent: 'space-between' }]}>
                        <Text style={s.text}>{GROUP_NAMES[g]}</Text>
                        <Text style={s.dim}>{n} series</Text>
                      </View>
                      <View style={{ height: 8, backgroundColor: C.card2, borderRadius: 4, marginTop: 3 }}>
                        <View style={{ width: `${Math.max(Math.min(1, n / 20) * 100, n ? 4 : 0)}%`, height: 8, backgroundColor: color, borderRadius: 4 }} />
                      </View>
                    </View>
                  );
                })}
                <Text style={[s.dim, { lineHeight: 18 }]}>Zona recomendada: 10–20 series por músculo a la semana (amarillo = por debajo, verde = en rango). Es una guía, no una regla.</Text>
              </View>
            </>
          ))}

        {tab === 'fuerza' &&
          (none ? (
            <Empty text="Aquí verás cuánto subes de peso en cada ejercicio, tus mejores marcas y cómo descansas. Empieza con tu primer entreno." />
          ) : (
            <>
              <Text style={[s.h2, { marginBottom: 8 }]}>Tus mejores marcas</Text>
              <View style={s.card}>
                {prs.map((p, i) => (
                  <View key={p.name} style={[s.row, { paddingVertical: 8, borderTopWidth: i ? 1 : 0, borderTopColor: C.border }]}>
                    <Ionicons name={i === 0 ? 'trophy' : 'ribbon-outline'} size={18} color={i === 0 ? '#F2C94C' : C.dim} />
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={s.text}>{p.name}</Text>
                      <Text style={[s.dim, { fontSize: 11 }]}>{fmtDate(p.date)}</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={{ color: C.accent, fontWeight: '800' }}>{p.weight} kg × {p.reps}</Text>
                      <Text style={[s.dim, { fontSize: 11 }]}>1RM ≈ {Math.round(p.rm)} kg</Text>
                    </View>
                  </View>
                ))}
              </View>
              <AnalysisPanel logs={logs} />
            </>
          ))}

        {tab === 'cuerpo' && (
          <>
            <HabitsPanel habits={habits} onHabits={onHabits} body={body} goal={goal} />
            <DataPanel body={body} onBody={onBody} onRestored={onRestored} />
          </>
        )}

        {tab === 'historial' &&
          (none ? (
            <Empty text="Todavía no hay entrenos guardados." />
          ) : (
            <>
              {history.map((l) => (
                <TouchableOpacity
                  key={l.id}
                  style={s.card}
                  onLongPress={() =>
                    Alert.alert('Borrar entreno', '¿Quitar este entreno del historial?', [
                      { text: 'Cancelar', style: 'cancel' },
                      { text: 'Borrar', style: 'destructive', onPress: () => onDelete(l.id) },
                    ])
                  }
                >
                  <View style={[s.row, { justifyContent: 'space-between' }]}>
                    <Text style={[s.h2, { flex: 1 }]} numberOfLines={1}>{l.routineName}</Text>
                    <Text style={s.dim}>{fmtDate(l.date)}</Text>
                  </View>
                  <Text style={[s.dim, { marginVertical: 4 }]}>{Math.round(l.durationSec / 60)} min</Text>
                  {l.entries.map((e) => (
                    <Text key={e.name} style={s.text}>{e.name}: {e.sets.map((x) => `${x.weight}×${x.reps}`).join(', ')}</Text>
                  ))}
                  <Text style={[s.dim, { marginTop: 6 }]}>Mantén pulsado para borrar</Text>
                </TouchableOpacity>
              ))}
            </>
          ))}
      </ScrollView>
    </View>
  );
}

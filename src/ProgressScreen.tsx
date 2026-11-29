import React, { useMemo } from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import DataPanel from './DataPanel';
import HabitsPanel from './HabitsPanel';
import { GROUP_NAMES, Group } from './exTypes';
import { BodyEntry, Habit, WorkoutLog, statsByExercise } from './store';
import { progressIndex, weekStreak, weeklyVolume, workoutsInDays } from './tools';
import { C, s } from './theme';

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' });

type Props = { logs: WorkoutLog[]; onDelete: (id: string) => void; body: BodyEntry[]; onBody: (b: BodyEntry[]) => void; habits: Habit[]; onHabits: (h: Habit[]) => void; onRestored: () => void };

export default function ProgressScreen({ logs, onDelete, body, onBody, habits, onHabits, onRestored }: Props) {
  const stats = useMemo(() => statsByExercise(logs), [logs]);
  const history = useMemo(() => [...logs].sort((a, b) => b.date.localeCompare(a.date)), [logs]);

  const thisWeek = workoutsInDays(logs, 7);

  const vol = weeklyVolume(logs, 7);
  const streak = weekStreak(logs);
  const idx = progressIndex(logs);

  if (!logs.length) {
    return (
      <ScrollView style={s.screen} contentContainerStyle={s.pad}>
        <Text style={s.h1}>Progreso</Text>
        <Text style={[s.dim, { marginBottom: 12 }]}>Termina tu primer entreno y aquí verás tus récords, tu volumen semanal y tu racha.</Text>
        <HabitsPanel habits={habits} onHabits={onHabits} body={body} />
        <DataPanel body={body} onBody={onBody} onRestored={onRestored} />
      </ScrollView>
    );
  }

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.pad}>
      <Text style={s.h1}>Progreso</Text>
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
        <Text style={{ color: C.accent, fontSize: 24, fontWeight: '800' }}>🔥 {streak} {streak === 1 ? 'semana' : 'semanas'} seguidas</Text>
        <Text style={s.dim}>entrenando al menos una vez por semana</Text>
        {streak >= 6 && (
          <Text style={[s.dim, { marginTop: 8, lineHeight: 18 }]}>
            Llevas {streak} semanas sin parar. Si notas fatiga acumulada, una semana más ligera (mismo plan con la mitad de series) es una práctica común de recuperación.
          </Text>
        )}
      </View>

      <View style={s.card}>
        <Text style={s.h2}>Tu progreso personal</Text>
        {idx ? (
          <>
            <Text style={{ color: idx.pct >= 0 ? C.accent : '#F2C94C', fontSize: 28, fontWeight: '800', marginTop: 4 }}>
              {idx.pct >= 0 ? '+' : ''}{idx.pct.toFixed(0)} %
            </Text>
            <Text style={s.dim}>cambio medio de tu fuerza estimada (1RM) desde tu primera sesión, en {idx.n} {idx.n === 1 ? 'ejercicio' : 'ejercicios'}.</Text>
          </>
        ) : (
          <Text style={[s.dim, { marginTop: 4 }]}>Aparecerá cuando repitas un ejercicio con al menos 2 semanas de diferencia.</Text>
        )}
        <Text style={[s.dim, { marginTop: 8, lineHeight: 18 }]}>
          Cada persona responde distinto al entrenamiento: compárate con tu propio punto de partida, no con otros.
        </Text>
      </View>

      <Text style={[s.h2, { marginVertical: 8 }]}>Series por músculo (últimos 7 días)</Text>
      <View style={s.card}>
        {(Object.keys(GROUP_NAMES) as Group[]).map((g) => {
          const n = vol[g] ?? 0;
          const pct = Math.min(1, n / 20);
          const color = n === 0 ? C.border : n < 10 ? '#F2C94C' : n <= 20 ? C.accent : C.danger;
          return (
            <View key={g} style={{ marginBottom: 8 }}>
              <View style={[s.row, { justifyContent: 'space-between' }]}>
                <Text style={s.text}>{GROUP_NAMES[g]}</Text>
                <Text style={s.dim}>{n} series</Text>
              </View>
              <View style={{ height: 8, backgroundColor: C.card2, borderRadius: 4, marginTop: 3 }}>
                <View style={{ width: `${Math.max(pct * 100, n ? 4 : 0)}%`, height: 8, backgroundColor: color, borderRadius: 4 }} />
              </View>
            </View>
          );
        })}
        <Text style={[s.dim, { lineHeight: 18 }]}>
          Zona recomendada para crecer: 10–20 series semanales por músculo (amarillo = por debajo, verde = en rango). Es una guía, no una regla exacta.
        </Text>
      </View>

      <Text style={[s.h2, { marginVertical: 8 }]}>Récords por ejercicio</Text>
      {stats.map((st) => {
        const last = st.sessions.slice(-8);
        const max = Math.max(...last.map((x) => x.top), 1);
        return (
          <View key={st.name} style={s.card}>
            <Text style={s.h2}>{st.name}</Text>
            <Text style={[s.dim, { marginTop: 2 }]}>
              Mejor peso {st.maxWeight} kg · 1RM estimado {Math.round(st.best1RM)} kg
            </Text>
            <View style={[s.row, { alignItems: 'flex-end', height: 60, marginTop: 10, gap: 4 }]}>
              {last.map((x, i) => (
                <View
                  key={i}
                  style={{
                    flex: 1,
                    height: Math.max(4, (x.top / max) * 60),
                    backgroundColor: i === last.length - 1 ? C.accent : C.card2,
                    borderRadius: 4,
                  }}
                />
              ))}
            </View>
            <Text style={[s.dim, { marginTop: 4 }]}>Peso máximo por sesión (últimas {last.length})</Text>
          </View>
        );
      })}

      <Text style={[s.h2, { marginVertical: 8 }]}>Historial</Text>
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
            <Text key={e.name} style={s.text}>
              {e.name}: {e.sets.map((x) => `${x.weight}×${x.reps}`).join(', ')}
            </Text>
          ))}
          <Text style={[s.dim, { marginTop: 6 }]}>Mantén pulsado para borrar</Text>
        </TouchableOpacity>
      ))}
      <HabitsPanel habits={habits} onHabits={onHabits} body={body} />
      <DataPanel body={body} onBody={onBody} onRestored={onRestored} />
    </ScrollView>
  );
}

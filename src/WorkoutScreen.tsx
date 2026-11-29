import React, { useEffect, useRef, useState } from 'react';
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, Vibration, View } from 'react-native';
import { useKeepAwake } from 'expo-keep-awake';
import ExerciseDetail from './ExerciseDetail';
import { byId, byName } from './exercises';
import { EntryLog, Routine, WorkoutLog, progressionHint, uid } from './store';
import PlateCalculator from './PlateCalculator';
import { warmupSets } from './tools';
import { C, s } from './theme';

type SetState = { weight: string; reps: string; rir: string; done: boolean };
type EntryState = { name: string; sets: SetState[] };

const REST_OPTIONS = [60, 90, 120, 180];
const fmt = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
const num = (v: string) => Number(v.replace(',', '.')) || 0;

type Props = {
  routine: Routine;
  logs: WorkoutLog[];
  onFinish: (log: WorkoutLog) => void;
  onCancel: () => void;
};

export default function WorkoutScreen({ routine, logs, onFinish, onCancel }: Props) {
  useKeepAwake();

  const [entries, setEntries] = useState<EntryState[]>(() => {
    const recent = [...logs].sort((a, b) => b.date.localeCompare(a.date));
    return routine.exercises.map((ex) => {
      const last = recent.flatMap((l) => l.entries).find((e) => e.name === ex.name);
      return {
        name: ex.name,
        sets: Array.from({ length: ex.sets }, (_, i) => {
          const prev = last?.sets[i] ?? last?.sets[last.sets.length - 1];
          return { weight: prev ? String(prev.weight) : '', reps: prev ? String(prev.reps) : '', rir: '', done: false };
        }),
      };
    });
  });

  const startRef = useRef(0);
  const [elapsed, setElapsed] = useState(0);
  const [restLen, setRestLen] = useState(90);
  const [rest, setRest] = useState(0);
  const [infoId, setInfoId] = useState<string | null>(null);
  const [showPlates, setShowPlates] = useState(false);
  const [warm, setWarm] = useState<number | null>(null);

  useEffect(() => {
    startRef.current = Date.now();
    const t = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startRef.current) / 1000));
      setRest((r) => {
        if (r === 1) Vibration.vibrate([0, 400, 150, 400]);
        return r > 0 ? r - 1 : 0;
      });
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const update = (ei: number, si: number, patch: Partial<SetState>) =>
    setEntries((prev) =>
      prev.map((e, i) => (i !== ei ? e : { ...e, sets: e.sets.map((x, j) => (j === si ? { ...x, ...patch } : x)) })),
    );

  const toggle = (ei: number, si: number) => {
    const wasDone = entries[ei].sets[si].done;
    update(ei, si, { done: !wasDone });
    if (!wasDone) setRest(routine.exercises[ei]?.rest ?? restLen);
  };

  const addSet = (ei: number) =>
    setEntries((prev) =>
      prev.map((e, i) => {
        if (i !== ei) return e;
        const last = e.sets[e.sets.length - 1];
        return { ...e, sets: [...e.sets, { weight: last?.weight ?? '', reps: last?.reps ?? '', rir: '', done: false }] };
      }),
    );

  const finish = () => {
    const logEntries: EntryLog[] = entries
      .map((e) => ({
        name: e.name,
        sets: e.sets.filter((x) => x.done && num(x.reps) > 0).map((x) => ({ reps: num(x.reps), weight: num(x.weight), ...(x.rir !== '' ? { rir: num(x.rir) } : {}) })),
      }))
      .filter((e) => e.sets.length);
    if (!logEntries.length) {
      Alert.alert('Nada que guardar', 'Marca al menos una serie como hecha (✓).');
      return;
    }
    onFinish({
      id: uid(),
      date: new Date().toISOString(),
      routineName: routine.name,
      durationSec: elapsed,
      entries: logEntries,
    });
  };

  const cancel = () =>
    Alert.alert('Salir', '¿Descartar este entreno?', [
      { text: 'Seguir', style: 'cancel' },
      { text: 'Descartar', style: 'destructive', onPress: onCancel },
    ]);

  if (showPlates) return <PlateCalculator onClose={() => setShowPlates(false)} />;
  const info = infoId ? byId(infoId) : undefined;
  if (info) return <ExerciseDetail ex={info} onClose={() => setInfoId(null)} />;

  return (
    <View style={s.screen}>
      <View style={{ backgroundColor: C.card, padding: 12, borderBottomWidth: 1, borderBottomColor: C.border }}>
        <View style={[s.row, { justifyContent: 'space-between' }]}>
          <View style={{ flex: 1 }}>
            <Text style={s.h2} numberOfLines={1}>{routine.name}</Text>
            <Text style={s.dim}>Tiempo {fmt(elapsed)}</Text>
            <TouchableOpacity onPress={() => setShowPlates(true)}><Text style={{ color: C.accent, fontSize: 12, marginTop: 2 }}>🧮 Calculadora de discos</Text></TouchableOpacity>
          </View>
          {rest > 0 ? (
            <TouchableOpacity onPress={() => setRest(0)} style={{ alignItems: 'center' }}>
              <Text style={{ color: C.accent, fontSize: 30, fontWeight: '800' }}>{fmt(rest)}</Text>
              <Text style={s.dim}>descanso · toca para saltar</Text>
            </TouchableOpacity>
          ) : (
            <View style={[s.row, { gap: 6 }]}>
              {REST_OPTIONS.map((r) => (
                <TouchableOpacity
                  key={r}
                  onPress={() => setRestLen(r)}
                  style={[s.btnGhost, { paddingHorizontal: 9, paddingVertical: 6 }, restLen === r && { backgroundColor: C.accent }]}
                >
                  <Text style={[s.btnGhostText, { fontSize: 12 }, restLen === r && { color: C.accentText }]}>{r}s</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </View>

      <ScrollView contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
        {entries.map((e, ei) => (
          <View key={e.name + ei} style={s.card}>
            <View style={[s.row, { justifyContent: 'space-between', marginBottom: 4 }]}>
              <Text style={[s.h2, { flex: 1 }]}>{e.name}</Text>
              {(routine.exercises[ei]?.exId ?? byName(e.name)?.id) && (
                <TouchableOpacity style={s.btnGhost} onPress={() => setInfoId((routine.exercises[ei]?.exId ?? byName(e.name)?.id) as string)}>
                  <Text style={s.btnGhostText}>▶ Cómo se hace</Text>
                </TouchableOpacity>
              )}
            </View>
            {!!routine.exercises[ei]?.reps && (
              <Text style={[s.dim, { marginBottom: 2 }]}>
                Objetivo: {routine.exercises[ei].reps} reps · deja 1–3 en reserva · descanso {Math.round((routine.exercises[ei].rest ?? restLen) / 60 * 10) / 10} min
              </Text>
            )}
            {!!progressionHint(e.name, routine.exercises[ei]?.reps, logs) && (
              <Text style={{ color: C.accent, fontSize: 12, marginBottom: 8 }}>
                {progressionHint(e.name, routine.exercises[ei]?.reps, logs)}
              </Text>
            )}
            <View style={[s.row, { marginBottom: 4 }]}>
              <Text style={[s.dim, { width: 28 }]}>#</Text>
              <Text style={[s.dim, { flex: 1, textAlign: 'center' }]}>kg</Text>
              <Text style={[s.dim, { flex: 1, textAlign: 'center' }]}>reps</Text>
              <Text style={[s.dim, { width: 44, textAlign: 'center' }]}>RIR</Text>
              <View style={{ width: 52 }} />
            </View>
            {e.sets.map((x, si) => (
              <View key={si} style={[s.row, { marginBottom: 6, opacity: x.done ? 0.55 : 1 }]}>
                <Text style={[s.text, { width: 28 }]}>{si + 1}</Text>
                <TextInput
                  style={[s.input, { flex: 1, marginHorizontal: 4, textAlign: 'center' }]}
                  keyboardType="decimal-pad"
                  value={x.weight}
                  onChangeText={(v) => update(ei, si, { weight: v })}
                  placeholder="0"
                  placeholderTextColor={C.dim}
                />
                <TextInput
                  style={[s.input, { flex: 1, marginHorizontal: 4, textAlign: 'center' }]}
                  keyboardType="number-pad"
                  value={x.reps}
                  onChangeText={(v) => update(ei, si, { reps: v })}
                  placeholder="0"
                  placeholderTextColor={C.dim}
                />
                <TextInput
                  style={[s.input, { width: 44, marginHorizontal: 4, textAlign: 'center', paddingHorizontal: 2 }]}
                  keyboardType="number-pad"
                  maxLength={1}
                  value={x.rir}
                  onChangeText={(v) => update(ei, si, { rir: v })}
                  placeholder="–"
                  placeholderTextColor={C.dim}
                />
                <TouchableOpacity
                  onPress={() => toggle(ei, si)}
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 10,
                    backgroundColor: x.done ? C.accent : C.card2,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text style={{ color: x.done ? C.accentText : C.dim, fontSize: 20, fontWeight: '800' }}>✓</Text>
                </TouchableOpacity>
              </View>
            ))}
            <View style={[s.row, { gap: 8, marginTop: 4 }]}>
              <TouchableOpacity style={[s.btnGhost, { flex: 1 }]} onPress={() => addSet(ei)}>
                <Text style={s.btnGhostText}>+ Añadir serie</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.btnGhost} onPress={() => setWarm(warm === ei ? null : ei)}>
                <Text style={s.btnGhostText}>🔥 Calentar</Text>
              </TouchableOpacity>
            </View>
            {warm === ei && (
              <Text style={[s.dim, { marginTop: 8, lineHeight: 19 }]}>
                {warmupSets(num(e.sets[0]?.weight ?? ''))
                  .map((w) => `${w.weight} kg × ${w.reps}`)
                  .join('  →  ') || 'Con este peso basta con 1–2 series ligeras del mismo ejercicio.'}
              </Text>
            )}
          </View>
        ))}
        <TouchableOpacity style={s.btn} onPress={finish}>
          <Text style={s.btnText}>Terminar y guardar</Text>
        </TouchableOpacity>
        <View style={{ height: 10 }} />
        <TouchableOpacity style={s.btnGhost} onPress={cancel}>
          <Text style={[s.btnGhostText, { color: C.danger }]}>Descartar entreno</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

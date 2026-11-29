import React, { useEffect, useRef, useState } from 'react';
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, Vibration, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useKeepAwake } from 'expo-keep-awake';
import ExerciseDetail from './ExerciseDetail';
import PlateCalculator from './PlateCalculator';
import { byId, byName } from './exercises';
import { EntryLog, Routine, WorkoutLog, progressionHint, uid } from './store';
import { warmupSets } from './tools';
import { C, s } from './theme';

type SetState = { weight: string; reps: string; rir: string; done: boolean; restSec?: number };
type EntryState = { name: string; sets: SetState[] };

const REST_OPTIONS = [60, 90, 120, 180];
const fmt = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
const num = (v: string) => Number(v.replace(',', '.')) || 0;

type Props = { routine: Routine; logs: WorkoutLog[]; onFinish: (log: WorkoutLog) => void; onCancel: () => void };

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
  const lastDoneAt = useRef<number | null>(null);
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
    setEntries((prev) => prev.map((e, i) => (i !== ei ? e : { ...e, sets: e.sets.map((x, j) => (j === si ? { ...x, ...patch } : x)) })));

  const toggle = (ei: number, si: number) => {
    const wasDone = entries[ei].sets[si].done;
    if (!wasDone) {
      // Descanso real: tiempo desde la serie anterior (si fue hace menos de 15 min)
      const now = Date.now();
      const gap = lastDoneAt.current ? Math.round((now - lastDoneAt.current) / 1000) : undefined;
      lastDoneAt.current = now;
      update(ei, si, { done: true, restSec: gap !== undefined && gap < 900 ? gap : undefined });
      setRest(routine.exercises[ei]?.rest ?? restLen);
    } else update(ei, si, { done: false, restSec: undefined });
  };

  const addSet = (ei: number) =>
    setEntries((prev) =>
      prev.map((e, i) => {
        if (i !== ei) return e;
        const last = e.sets[e.sets.length - 1];
        return { ...e, sets: [...e.sets, { weight: last?.weight ?? '', reps: last?.reps ?? '', rir: '', done: false }] };
      }),
    );

  const totalSets = entries.reduce((a, e) => a + e.sets.length, 0);
  const doneSets = entries.reduce((a, e) => a + e.sets.filter((x) => x.done).length, 0);

  const finish = () => {
    const logEntries: EntryLog[] = entries
      .map((e) => ({
        name: e.name,
        sets: e.sets.filter((x) => x.done && num(x.reps) > 0).map((x) => ({ reps: num(x.reps), weight: num(x.weight), ...(x.rir !== '' ? { rir: num(x.rir) } : {}), ...(x.restSec !== undefined ? { restSec: x.restSec } : {}) })),
      }))
      .filter((e) => e.sets.length);
    if (!logEntries.length) {
      Alert.alert('Nada que guardar', 'Marca al menos una serie como hecha con la casilla ✓.');
      return;
    }
    onFinish({ id: uid(), date: new Date().toISOString(), routineName: routine.name, durationSec: elapsed, entries: logEntries });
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
            <TouchableOpacity onPress={() => setShowPlates(true)} style={[s.row, { marginTop: 3, gap: 4 }]}>
              <Ionicons name="calculator-outline" size={14} color={C.accent} />
              <Text style={{ color: C.accent, fontSize: 12 }}>Calculadora de discos</Text>
            </TouchableOpacity>
          </View>
          {rest > 0 ? (
            <TouchableOpacity onPress={() => setRest(0)} style={{ alignItems: 'center' }}>
              <Text style={{ color: C.accent, fontSize: 30, fontWeight: '800' }}>{fmt(rest)}</Text>
              <Text style={s.dim}>descanso · toca para saltar</Text>
            </TouchableOpacity>
          ) : (
            <View style={[s.row, { gap: 6 }]}>
              {REST_OPTIONS.map((r) => (
                <TouchableOpacity key={r} onPress={() => setRestLen(r)} style={[s.btnGhost, { paddingHorizontal: 9, paddingVertical: 6 }, restLen === r && { backgroundColor: C.accent }]}>
                  <Text style={[s.btnGhostText, { fontSize: 12 }, restLen === r && { color: C.accentText }]}>{r}s</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
        <View style={[s.row, { marginTop: 10, gap: 8 }]}>
          <View style={{ flex: 1, height: 8, backgroundColor: C.card2, borderRadius: 4 }}>
            <View style={{ width: `${totalSets ? (doneSets / totalSets) * 100 : 0}%`, height: 8, backgroundColor: C.accent, borderRadius: 4 }} />
          </View>
          <Text style={{ color: C.text, fontWeight: '800', fontSize: 13 }}>{doneSets}/{totalSets} series</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
        {entries.map((e, ei) => {
          const plan = routine.exercises[ei];
          const exId = plan?.exId ?? byName(e.name)?.id;
          const done = e.sets.filter((x) => x.done).length;
          const hint = progressionHint(e.name, plan?.reps, logs);
          const finished = done >= e.sets.length && e.sets.length > 0;
          return (
            <View key={e.name + ei} style={[s.card, finished && { borderColor: C.accent }]}>
              <View style={[s.row, { justifyContent: 'space-between' }]}>
                <Text style={[s.h2, { flex: 1 }]}>{e.name}</Text>
                {exId && (
                  <TouchableOpacity style={[s.btnGhost, s.row, { gap: 4, paddingVertical: 7 }]} onPress={() => setInfoId(exId)}>
                    <Ionicons name="play-circle-outline" size={18} color={C.text} />
                    <Text style={[s.btnGhostText, { fontSize: 12 }]}>Cómo se hace</Text>
                  </TouchableOpacity>
                )}
              </View>

              <View style={[s.row, { justifyContent: 'space-between', marginTop: 8 }]}>
                <Text style={s.dim}>
                  Objetivo: {plan?.sets ?? e.sets.length} series{plan?.reps ? ` × ${plan.reps} reps` : ''}
                </Text>
                <View style={[s.row, { gap: 4 }]}>
                  {e.sets.map((x, i) => (
                    <View key={i} style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: x.done ? C.accent : 'transparent', borderWidth: 2, borderColor: x.done ? C.accent : C.dim }} />
                  ))}
                </View>
              </View>
              <Text style={{ color: finished ? C.accent : C.text, fontWeight: '700', marginTop: 4 }}>
                {finished ? '¡Ejercicio completo!' : `Llevas ${done} de ${e.sets.length} series`}
              </Text>
              {!!hint && <Text style={{ color: C.accent, fontSize: 12, marginTop: 4, lineHeight: 17 }}>{hint}</Text>}

              <View style={{ marginTop: 10, borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: C.border }}>
                <View style={[s.row, { backgroundColor: C.card2, paddingVertical: 6, paddingHorizontal: 8 }]}>
                  <Text style={[s.dim, { width: 34, fontWeight: '700', fontSize: 11 }]}>SERIE</Text>
                  <Text style={[s.dim, { width: 50, textAlign: 'center', fontWeight: '700', fontSize: 11 }]}>OBJ.</Text>
                  <Text style={[s.dim, { flex: 1, textAlign: 'center', fontWeight: '700', fontSize: 11 }]}>KG</Text>
                  <Text style={[s.dim, { flex: 1, textAlign: 'center', fontWeight: '700', fontSize: 11 }]}>REPS</Text>
                  <Text style={[s.dim, { width: 44, textAlign: 'center', fontWeight: '700', fontSize: 11 }]}>RIR</Text>
                  <View style={{ width: 46 }} />
                </View>
                {e.sets.map((x, si) => (
                  <View key={si} style={[s.row, { paddingVertical: 5, paddingHorizontal: 8, borderTopWidth: 1, borderTopColor: C.border, backgroundColor: x.done ? 'rgba(182,242,60,0.08)' : 'transparent' }]}>
                    <Text style={{ width: 34, color: x.done ? C.accent : C.text, fontWeight: '800' }}>{si + 1}</Text>
                    <Text numberOfLines={1} style={{ width: 50, textAlign: 'center', color: C.dim, fontSize: 12 }}>{plan?.reps ?? '–'}</Text>
                    <TextInput style={[s.input, { flex: 1, width: 0, marginHorizontal: 3, textAlign: 'center', paddingVertical: 7 }]} keyboardType="decimal-pad" value={x.weight} onChangeText={(v) => update(ei, si, { weight: v })} placeholder="0" placeholderTextColor={C.dim} />
                    <TextInput style={[s.input, { flex: 1, width: 0, marginHorizontal: 3, textAlign: 'center', paddingVertical: 7 }]} keyboardType="number-pad" value={x.reps} onChangeText={(v) => update(ei, si, { reps: v })} placeholder="0" placeholderTextColor={C.dim} />
                    <TextInput style={[s.input, { width: 44, marginHorizontal: 3, textAlign: 'center', paddingHorizontal: 2, paddingVertical: 7 }]} keyboardType="number-pad" maxLength={1} value={x.rir} onChangeText={(v) => update(ei, si, { rir: v })} placeholder="–" placeholderTextColor={C.dim} />
                    <TouchableOpacity onPress={() => toggle(ei, si)} style={{ width: 40, height: 38, borderRadius: 10, backgroundColor: x.done ? C.accent : C.card2, alignItems: 'center', justifyContent: 'center' }}>
                      <Ionicons name="checkmark" size={22} color={x.done ? C.accentText : C.dim} />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>

              <View style={[s.row, { gap: 8, marginTop: 10 }]}>
                <TouchableOpacity style={[s.btnGhost, s.row, { flex: 1, gap: 6, justifyContent: 'center' }]} onPress={() => addSet(ei)}>
                  <Ionicons name="add" size={18} color={C.text} />
                  <Text style={s.btnGhostText}>Añadir serie</Text>
                </TouchableOpacity>
                {(plan?.exId ? byId(plan.exId)?.compound : byName(e.name)?.compound) && (
                  <TouchableOpacity style={[s.btnGhost, s.row, { gap: 6 }]} onPress={() => setWarm(warm === ei ? null : ei)}>
                    <Ionicons name="help-circle-outline" size={18} color={C.text} />
                    <Text style={s.btnGhostText}>Calentamiento</Text>
                  </TouchableOpacity>
                )}
              </View>
              {warm === ei && (
                <View style={{ marginTop: 8, backgroundColor: C.card2, borderRadius: 10, padding: 10 }}>
                  <Text style={{ color: C.text, lineHeight: 20 }}>
                    Antes de la serie pesada, haz 2–3 series suaves para preparar músculos y articulaciones. No cuentan como series del ejercicio.
                  </Text>
                  <Text style={{ color: C.accent, marginTop: 6, fontWeight: '700' }}>
                    {warmupSets(num(e.sets[0]?.weight ?? '')).map((w) => `${w.weight} kg × ${w.reps}`).join('  →  ') || 'Con este peso basta con 1–2 series ligeras (la barra sola o poco peso).'}
                  </Text>
                </View>
              )}
            </View>
          );
        })}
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

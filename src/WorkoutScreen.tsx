import React, { useEffect, useRef, useState } from 'react';
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, Vibration, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useKeepAwake } from 'expo-keep-awake';
import ExerciseDetail from './ExerciseDetail';
import Figure, { muscleGroups } from './Figure';
import PlateCalculator from './PlateCalculator';
import { byId, byName } from './exercises';
import { Exercise } from './exTypes';
import { askRestPermission, cancelRestAlert, scheduleRestAlert } from './restAlert';
import { EntryLog, Routine, RoutineExercise, WorkoutLog, progressionHint, uid } from './store';
import { alternativesFor } from './substitutes';
import { warmupSets } from './tools';
import { C, s } from './theme';

type SetState = { weight: string; reps: string; rir: string; done: boolean; restSec?: number };
type EntryState = { name: string; sets: SetState[] };

const REST_OPTIONS = [60, 90, 120, 180];
const fmt = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
const num = (v: string) => Number(v.replace(',', '.')) || 0;

type Props = { routine: Routine; logs: WorkoutLog[]; myEquipment: string[]; expert?: boolean; onFinish: (log: WorkoutLog) => void; onCancel: () => void };

export default function WorkoutScreen({ routine, logs, myEquipment, expert, onFinish, onCancel }: Props) {
  useKeepAwake();

  // Copia local del plan: permite sustituir un ejercicio solo en este entreno.
  const [plans, setPlans] = useState<RoutineExercise[]>(routine.exercises);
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
  const alertId = useRef<string | null>(null);
  const asked = useRef(false);
  const [elapsed, setElapsed] = useState(0);
  const [restLen, setRestLen] = useState(90);
  const [restEnd, setRestEnd] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [infoId, setInfoId] = useState<string | null>(null);
  const [showPlates, setShowPlates] = useState(false);
  const [warm, setWarm] = useState<number | null>(null);
  const [subFor, setSubFor] = useState<number | null>(null);

  useEffect(() => {
    startRef.current = Date.now();
    const t = setInterval(() => {
      setNow(Date.now());
      setElapsed(Math.floor((Date.now() - startRef.current) / 1000));
    }, 1000);
    return () => {
      clearInterval(t);
      cancelRestAlert(alertId.current);
    };
  }, []);

  const rest = restEnd ? Math.max(0, Math.ceil((restEnd - now) / 1000)) : 0;
  const vibrated = useRef(false);
  useEffect(() => {
    if (restEnd && rest === 0 && !vibrated.current) {
      vibrated.current = true;
      Vibration.vibrate([0, 400, 150, 400]);
      setRestEnd(null);
    }
  }, [rest, restEnd]);

  const stopRest = () => {
    setRestEnd(null);
    cancelRestAlert(alertId.current);
    alertId.current = null;
  };

  const startRest = async (secs: number, ei: number) => {
    vibrated.current = false;
    setNow(Date.now());
    setRestEnd(Date.now() + secs * 1000);
    cancelRestAlert(alertId.current);
    if (!asked.current) {
      asked.current = true;
      await askRestPermission();
    }
    alertId.current = await scheduleRestAlert(secs, `Toca otra serie de ${entries[ei]?.name ?? 'tu ejercicio'}.`);
  };

  const update = (ei: number, si: number, patch: Partial<SetState>) =>
    setEntries((prev) => prev.map((e, i) => (i !== ei ? e : { ...e, sets: e.sets.map((x, j) => (j === si ? { ...x, ...patch } : x)) })));

  const toggle = (ei: number, si: number) => {
    const wasDone = entries[ei].sets[si].done;
    if (!wasDone) {
      const t = Date.now();
      const gap = lastDoneAt.current ? Math.round((t - lastDoneAt.current) / 1000) : undefined;
      lastDoneAt.current = t;
      update(ei, si, { done: true, restSec: gap !== undefined && gap < 900 ? gap : undefined });
      startRest(plans[ei]?.rest ?? restLen, ei);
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

  const substitute = (ei: number, ex: Exercise) => {
    setPlans((p) => p.map((x, i) => (i === ei ? { ...x, name: ex.name, exId: ex.id } : x)));
    setEntries((p) => p.map((e, i) => (i === ei ? { ...e, name: ex.name } : e)));
    setSubFor(null);
  };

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
    stopRest();
    onFinish({ id: uid(), date: new Date().toISOString(), routineName: routine.name, durationSec: elapsed, entries: logEntries });
  };

  const cancel = () =>
    Alert.alert('Salir', '¿Descartar este entreno?', [
      { text: 'Seguir', style: 'cancel' },
      { text: 'Descartar', style: 'destructive', onPress: () => { stopRest(); onCancel(); } },
    ]);

  if (showPlates) return <PlateCalculator onClose={() => setShowPlates(false)} />;
  const info = infoId ? byId(infoId) : undefined;
  if (info) return <ExerciseDetail ex={info} expert={expert} onClose={() => setInfoId(null)} />;

  if (subFor !== null) {
    const cur = plans[subFor]?.exId ? byId(plans[subFor].exId as string) : byName(entries[subFor].name);
    const alt = cur ? alternativesFor(cur, myEquipment) : { list: [], relaxed: false };
    return (
      <View style={s.screen}>
        <View style={[s.row, { padding: 12, justifyContent: 'space-between' }]}>
          <TouchableOpacity onPress={() => setSubFor(null)} style={[s.btnGhost, s.row, { gap: 4 }]}>
            <Ionicons name="chevron-back" size={16} color={C.text} />
            <Text style={s.btnGhostText}>Volver</Text>
          </TouchableOpacity>
          <Text style={s.h2}>Sustituir ejercicio</Text>
          <View style={{ width: 80 }} />
        </View>
        <ScrollView contentContainerStyle={s.pad}>
          <Text style={[s.dim, { marginBottom: 10, lineHeight: 19 }]}>
            {cur ? `Alternativas a «${cur.name}» que trabajan lo mismo.` : 'Este ejercicio es propio: no tengo alternativas sugeridas.'}
            {alt.relaxed && alt.list.length ? ' No encontré con tu equipo marcado, te muestro otras opciones de la misma zona.' : ''}
          </Text>
          {alt.list.map((e) => (
            <TouchableOpacity key={e.id} style={[s.card, s.row, { gap: 12, padding: 10 }]} onPress={() => substitute(subFor, e)}>
              <Figure anim={e.anim} groups={muscleGroups(e)} size={72} playing={false} still={1} />
              <View style={{ flex: 1 }}>
                <Text style={s.h2}>{e.name}</Text>
                <Text style={[s.dim, { marginTop: 2 }]}>{e.primary[0]}</Text>
              </View>
              <Text style={{ color: C.accent, fontWeight: '800' }}>Usar</Text>
            </TouchableOpacity>
          ))}
          <Text style={[s.dim, { marginTop: 4, lineHeight: 18, fontSize: 12 }]}>El cambio vale solo para este entreno. Tu rutina guardada no se modifica.</Text>
        </ScrollView>
      </View>
    );
  }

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
          {restEnd ? (
            <TouchableOpacity onPress={stopRest} style={{ alignItems: 'center' }}>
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
          const plan = plans[ei];
          const exId = plan?.exId ?? byName(e.name)?.id;
          const cat = exId ? byId(exId) : undefined;
          const done = e.sets.filter((x) => x.done).length;
          const hint = progressionHint(e.name, plan?.reps, logs);
          const finished = done >= e.sets.length && e.sets.length > 0;
          return (
            <View key={ei} style={[s.card, finished && { borderColor: C.accent }]}>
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
                <Text style={s.dim}>Objetivo: {plan?.sets ?? e.sets.length} series{plan?.reps ? ` × ${plan.reps} reps` : ''}</Text>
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

              <View style={[s.row, { gap: 8, marginTop: 10, flexWrap: 'wrap' }]}>
                <TouchableOpacity style={[s.btnGhost, s.row, { gap: 6 }]} onPress={() => addSet(ei)}>
                  <Ionicons name="add" size={18} color={C.text} />
                  <Text style={s.btnGhostText}>Serie</Text>
                </TouchableOpacity>
                {cat && (
                  <TouchableOpacity style={[s.btnGhost, s.row, { gap: 6 }]} onPress={() => setSubFor(ei)}>
                    <Ionicons name="swap-horizontal" size={18} color={C.text} />
                    <Text style={s.btnGhostText}>Sustituir</Text>
                  </TouchableOpacity>
                )}
                {cat?.compound && (
                  <TouchableOpacity style={[s.btnGhost, s.row, { gap: 6 }]} onPress={() => setWarm(warm === ei ? null : ei)}>
                    <Ionicons name="help-circle-outline" size={18} color={C.text} />
                    <Text style={s.btnGhostText}>Calentamiento</Text>
                  </TouchableOpacity>
                )}
              </View>
              {warm === ei && (
                <View style={{ marginTop: 8, backgroundColor: C.card2, borderRadius: 10, padding: 10 }}>
                  <Text style={{ color: C.text, lineHeight: 20 }}>Antes de la serie pesada, haz 2–3 series suaves para preparar músculos y articulaciones. No cuentan como series del ejercicio.</Text>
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

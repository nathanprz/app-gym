import React, { useState } from 'react';
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ExercisePicker, { TypeTag } from './ExercisePicker';
import { byId, byName } from './exercises';
import { GROUP_NAMES } from './exTypes';
import { Routine, RoutineExercise, uid } from './store';
import { C, s } from './theme';

const REP_PRESETS = ['4-6', '6-8', '8-12', '12-15', '15-20'];

export function Stepper({ value, onChange, min = 1, max = 12 }: { value: number; onChange: (n: number) => void; min?: number; max?: number }) {
  return (
    <View style={[s.row, { gap: 10 }]}>
      <TouchableOpacity onPress={() => onChange(Math.max(min, value - 1))} style={{ width: 38, height: 38, borderRadius: 10, backgroundColor: C.card2, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name="remove" size={20} color={C.text} />
      </TouchableOpacity>
      <Text style={{ color: C.text, fontSize: 20, fontWeight: '800', minWidth: 26, textAlign: 'center' }}>{value}</Text>
      <TouchableOpacity onPress={() => onChange(Math.min(max, value + 1))} style={{ width: 38, height: 38, borderRadius: 10, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name="add" size={20} color={C.accentText} />
      </TouchableOpacity>
    </View>
  );
}

/** Tabla resumen: ejercicio, series y repeticiones. */
export function RoutineTable({ exercises }: { exercises: RoutineExercise[] }) {
  const total = exercises.reduce((a, e) => a + e.sets, 0);
  return (
    <View style={{ borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: C.border }}>
      <View style={[s.row, { backgroundColor: C.card2, paddingVertical: 7, paddingHorizontal: 10 }]}>
        <Text style={[s.dim, { flex: 1, fontWeight: '700' }]}>EJERCICIO</Text>
        <Text style={[s.dim, { width: 52, textAlign: 'center', fontWeight: '700' }]}>SERIES</Text>
        <Text style={[s.dim, { width: 60, textAlign: 'center', fontWeight: '700' }]}>REPS</Text>
      </View>
      {exercises.map((e, i) => (
        <View key={i} style={[s.row, { paddingVertical: 8, paddingHorizontal: 10, borderTopWidth: 1, borderTopColor: C.border }]}>
          <Text style={[s.text, { flex: 1 }]} numberOfLines={1}>{e.name}</Text>
          <Text style={{ color: C.accent, width: 52, textAlign: 'center', fontWeight: '800' }}>{e.sets}</Text>
          <Text style={{ color: C.text, width: 60, textAlign: 'center' }}>{e.reps ?? '–'}</Text>
        </View>
      ))}
      <View style={[s.row, { backgroundColor: C.card2, paddingVertical: 7, paddingHorizontal: 10 }]}>
        <Text style={[s.dim, { flex: 1 }]}>{exercises.length} {exercises.length === 1 ? 'ejercicio' : 'ejercicios'}</Text>
        <Text style={{ color: C.text, fontWeight: '800' }}>{total} series en total</Text>
      </View>
    </View>
  );
}

type Props = { initial?: Routine | null; myEquipment: string[]; onSave: (r: Routine) => void; onCancel: () => void };

export default function RoutineBuilder({ initial, myEquipment, onSave, onCancel }: Props) {
  const [name, setName] = useState(initial?.name ?? '');
  const [items, setItems] = useState<RoutineExercise[]>(initial?.exercises ?? []);
  const [picking, setPicking] = useState(false);

  if (picking)
    return (
      <ExercisePicker
        myEquipment={myEquipment}
        onClose={() => setPicking(false)}
        onPick={(p) => {
          if ('custom' in p) setItems((x) => [...x, { name: p.custom, sets: 3, reps: '8-12', rest: 90 }]);
          else setItems((x) => [...x, { name: p.name, sets: p.compound ? 4 : 3, reps: p.compound ? '6-10' : '10-15', rest: p.compound ? 150 : 90, exId: p.id }]);
          setPicking(false);
        }}
      />
    );

  const upd = (i: number, patch: Partial<RoutineExercise>) => setItems((x) => x.map((e, j) => (j === i ? { ...e, ...patch } : e)));
  const move = (i: number, d: number) =>
    setItems((x) => {
      const j = i + d;
      if (j < 0 || j >= x.length) return x;
      const c = [...x];
      [c[i], c[j]] = [c[j], c[i]];
      return c;
    });

  const save = () => {
    if (!name.trim()) return Alert.alert('Falta el nombre', 'Ponle un nombre a tu rutina (por ejemplo «Pecho y tríceps»).');
    if (!items.length) return Alert.alert('Sin ejercicios', 'Agrega al menos un ejercicio.');
    onSave({ id: initial?.id || uid(), name: name.trim(), exercises: items });
  };

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
      <Text style={s.h1}>{initial ? 'Editar rutina' : 'Nueva rutina'}</Text>
      <Text style={[s.dim, { marginBottom: 6 }]}>Nombre</Text>
      <TextInput style={s.input} value={name} onChangeText={setName} placeholder="Ej: Pecho y tríceps" placeholderTextColor={C.dim} />

      <Text style={[s.h2, { marginTop: 18, marginBottom: 8 }]}>Ejercicios</Text>
      {items.map((e, i) => {
        const cat = e.exId ? byId(e.exId) : byName(e.name);
        const [lo, hi] = (e.reps ?? '8-12').split('-');
        return (
          <View key={i} style={s.card}>
            <View style={[s.row, { justifyContent: 'space-between' }]}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={s.h2}>{e.name}</Text>
                {cat ? (
                  <>
                    <Text style={[s.dim, { marginTop: 2 }]}>{GROUP_NAMES[cat.group]}</Text>
                    <TypeTag compound={cat.compound} />
                  </>
                ) : (
                  <Text style={[s.dim, { marginTop: 2 }]}>Ejercicio propio</Text>
                )}
              </View>
              <View style={[s.row, { gap: 4 }]}>
                <TouchableOpacity onPress={() => move(i, -1)} style={{ padding: 6 }}><Ionicons name="chevron-up" size={20} color={C.dim} /></TouchableOpacity>
                <TouchableOpacity onPress={() => move(i, 1)} style={{ padding: 6 }}><Ionicons name="chevron-down" size={20} color={C.dim} /></TouchableOpacity>
                <TouchableOpacity onPress={() => setItems((x) => x.filter((_, j) => j !== i))} style={{ padding: 6 }}><Ionicons name="trash-outline" size={20} color={C.danger} /></TouchableOpacity>
              </View>
            </View>

            <View style={[s.row, { justifyContent: 'space-between', marginTop: 12 }]}>
              <View>
                <Text style={[s.dim, { marginBottom: 6 }]}>Series</Text>
                <Stepper value={e.sets} onChange={(n) => upd(i, { sets: n })} />
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={[s.dim, { marginBottom: 6 }]}>Repeticiones</Text>
                <View style={[s.row, { gap: 6 }]}>
                  <TextInput style={[s.input, { width: 54, textAlign: 'center' }]} keyboardType="number-pad" maxLength={2} value={lo ?? ''} onChangeText={(v) => upd(i, { reps: hi !== undefined && hi !== '' ? `${v}-${hi}` : v })} />
                  <Text style={s.dim}>a</Text>
                  <TextInput style={[s.input, { width: 54, textAlign: 'center' }]} keyboardType="number-pad" maxLength={2} value={hi ?? ''} onChangeText={(v) => upd(i, { reps: v ? `${lo ?? ''}-${v}` : lo })} />
                </View>
              </View>
            </View>
            <View style={[s.row, { gap: 6, marginTop: 10, flexWrap: 'wrap' }]}>
              {REP_PRESETS.map((r) => (
                <TouchableOpacity key={r} onPress={() => upd(i, { reps: r })} style={[s.btnGhost, { paddingVertical: 5, paddingHorizontal: 10 }, e.reps === r && { backgroundColor: C.accent }]}>
                  <Text style={[s.btnGhostText, { fontSize: 12 }, e.reps === r && { color: C.accentText }]}>{r}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );
      })}

      <TouchableOpacity style={[s.btnGhost, s.row, { justifyContent: 'center', gap: 8, paddingVertical: 14, borderWidth: 1, borderColor: C.accent, borderStyle: 'dashed' }]} onPress={() => setPicking(true)}>
        <Ionicons name="add-circle-outline" size={22} color={C.accent} />
        <Text style={{ color: C.accent, fontWeight: '700' }}>Agregar ejercicio</Text>
      </TouchableOpacity>

      {items.length > 0 && (
        <>
          <Text style={[s.h2, { marginTop: 20, marginBottom: 8 }]}>Resumen de tu rutina</Text>
          <RoutineTable exercises={items} />
          <Text style={[s.dim, { marginTop: 8, lineHeight: 18 }]}>Esta tabla te recuerda cuántas series y repeticiones te tocan en cada ejercicio.</Text>
        </>
      )}

      <TouchableOpacity style={[s.btn, { marginTop: 20 }]} onPress={save}>
        <Text style={s.btnText}>Guardar rutina</Text>
      </TouchableOpacity>
      <View style={{ height: 10 }} />
      <TouchableOpacity style={s.btnGhost} onPress={onCancel}>
        <Text style={s.btnGhostText}>Cancelar</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

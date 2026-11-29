import React, { useState } from 'react';
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { byName } from './exercises';
import { Routine, RoutineExercise, uid } from './store';
import { C, s } from './theme';

function parseExercises(text: string): RoutineExercise[] {
  return text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const m = l.match(/^(.*?)[\s,x×]+(\d{1,2})$/i);
      return m && m[1].trim() ? { name: m[1].trim(), sets: Number(m[2]) } : { name: l, sets: 3 };
    });
}

const toText = (r: Routine) => r.exercises.map((e) => `${e.name} ${e.sets}`).join('\n');

type Props = {
  routines: Routine[];
  onChange: (r: Routine[]) => void;
  onStart: (r: Routine) => void;
  header?: React.ReactNode;
};

export default function RoutinesScreen({ routines, onChange, onStart, header }: Props) {
  const [editing, setEditing] = useState<Routine | null>(null);
  const [name, setName] = useState('');
  const [text, setText] = useState('');

  const open = (r: Routine | null) => {
    setEditing(r ?? { id: '', name: '', exercises: [] });
    setName(r?.name ?? '');
    setText(r ? toText(r) : '');
  };

  const save = () => {
    const exercises = parseExercises(text);
    if (!name.trim() || !exercises.length) {
      Alert.alert('Faltan datos', 'Pon un nombre y al menos un ejercicio.');
      return;
    }
    const old = editing?.exercises ?? [];
    const merged = exercises.map((e) => {
      const prev = old.find((o) => o.name === e.name);
      return { ...e, reps: prev?.reps, rest: prev?.rest, exId: prev?.exId ?? byName(e.name)?.id };
    });
    const routine: Routine = { id: editing?.id || uid(), name: name.trim(), exercises: merged };
    onChange(editing?.id ? routines.map((r) => (r.id === routine.id ? routine : r)) : [...routines, routine]);
    setEditing(null);
  };

  const remove = (r: Routine) =>
    Alert.alert('Borrar rutina', `¿Borrar "${r.name}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Borrar', style: 'destructive', onPress: () => onChange(routines.filter((x) => x.id !== r.id)) },
    ]);

  if (editing) {
    return (
      <ScrollView style={s.screen} contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
        <Text style={s.h1}>{editing.id ? 'Editar rutina' : 'Nueva rutina'}</Text>
        <Text style={[s.dim, { marginBottom: 6 }]}>Nombre</Text>
        <TextInput style={s.input} value={name} onChangeText={setName} placeholder="Ej: Día de pecho" placeholderTextColor={C.dim} />
        <Text style={[s.dim, { marginTop: 14, marginBottom: 6 }]}>Ejercicios (uno por línea, con las series al final)</Text>
        <TextInput
          style={[s.input, { minHeight: 160, textAlignVertical: 'top' }]}
          value={text}
          onChangeText={setText}
          multiline
          placeholder={'Press banca 4\nAperturas 3\nFondos 3'}
          placeholderTextColor={C.dim}
        />
        <View style={{ height: 16 }} />
        <TouchableOpacity style={s.btn} onPress={save}>
          <Text style={s.btnText}>Guardar</Text>
        </TouchableOpacity>
        <View style={{ height: 10 }} />
        <TouchableOpacity style={s.btnGhost} onPress={() => setEditing(null)}>
          <Text style={s.btnGhostText}>Cancelar</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.pad}>
      <Text style={s.h1}>Mis rutinas</Text>
      {header}
      {routines.map((r) => (
        <View key={r.id} style={s.card}>
          <Text style={s.h2}>{r.name}</Text>
          <Text style={[s.dim, { marginVertical: 6 }]}>
            {r.exercises.map((e) => `${e.name} (${e.sets}${e.reps ? '×' + e.reps : ''})`).join(' · ')}
          </Text>
          <View style={[s.row, { gap: 8, marginTop: 6 }]}>
            <TouchableOpacity style={[s.btn, { flex: 1 }]} onPress={() => onStart(r)}>
              <Text style={s.btnText}>Empezar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.btnGhost} onPress={() => open(r)}>
              <Text style={s.btnGhostText}>Editar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.btnGhost} onPress={() => remove(r)}>
              <Text style={[s.btnGhostText, { color: C.danger }]}>Borrar</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
      {!routines.length && <Text style={s.dim}>Aún no tienes rutinas. Crea la primera.</Text>}
      <TouchableOpacity style={[s.btn, { marginTop: 8 }]} onPress={() => open(null)}>
        <Text style={s.btnText}>+ Nueva rutina</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

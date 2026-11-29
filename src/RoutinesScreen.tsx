import React, { useState } from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import RoutineBuilder, { RoutineTable } from './RoutineBuilder';
import { Routine } from './store';
import { C, s } from './theme';

type Props = {
  routines: Routine[];
  myEquipment: string[];
  onChange: (r: Routine[]) => void;
  onStart: (r: Routine) => void;
  header?: React.ReactNode;
};

export default function RoutinesScreen({ routines, myEquipment, onChange, onStart, header }: Props) {
  const [editing, setEditing] = useState<Routine | null | 'new'>(null);

  if (editing)
    return (
      <RoutineBuilder
        initial={editing === 'new' ? null : editing}
        myEquipment={myEquipment}
        onCancel={() => setEditing(null)}
        onSave={(r) => {
          onChange(routines.some((x) => x.id === r.id) ? routines.map((x) => (x.id === r.id ? r : x)) : [...routines, r]);
          setEditing(null);
        }}
      />
    );

  const remove = (r: Routine) =>
    Alert.alert('Borrar rutina', `¿Borrar «${r.name}»?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Borrar', style: 'destructive', onPress: () => onChange(routines.filter((x) => x.id !== r.id)) },
    ]);

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.pad}>
      <Text style={s.h1}>Mis rutinas</Text>
      {header}

      {routines.length === 0 ? (
        <View style={[s.card, { alignItems: 'center', paddingVertical: 28 }]}>
          <Ionicons name="clipboard-outline" size={44} color={C.dim} />
          <Text style={[s.h2, { marginTop: 10 }]}>Aún no tienes rutinas</Text>
          <Text style={[s.dim, { textAlign: 'center', marginTop: 6, marginBottom: 16, lineHeight: 19 }]}>
            Crea la tuya: elige tus ejercicios, cuántas series y repeticiones, y la app te lo recuerda al entrenar.
          </Text>
          <TouchableOpacity style={[s.btn, s.row, { gap: 8, paddingHorizontal: 22 }]} onPress={() => setEditing('new')}>
            <Ionicons name="add" size={20} color={C.accentText} />
            <Text style={s.btnText}>Agregar nueva rutina</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {routines.map((r) => (
            <View key={r.id} style={s.card}>
              <Text style={[s.h2, { marginBottom: 10 }]}>{r.name}</Text>
              <RoutineTable exercises={r.exercises} />
              <View style={[s.row, { gap: 8, marginTop: 12 }]}>
                <TouchableOpacity style={[s.btn, s.row, { flex: 1, gap: 6, justifyContent: 'center' }]} onPress={() => onStart(r)}>
                  <Ionicons name="play" size={16} color={C.accentText} />
                  <Text style={s.btnText}>Empezar</Text>
                </TouchableOpacity>
                <TouchableOpacity style={s.btnGhost} onPress={() => setEditing(r)}>
                  <Ionicons name="create-outline" size={20} color={C.text} />
                </TouchableOpacity>
                <TouchableOpacity style={s.btnGhost} onPress={() => remove(r)}>
                  <Ionicons name="trash-outline" size={20} color={C.danger} />
                </TouchableOpacity>
              </View>
            </View>
          ))}
          <TouchableOpacity style={[s.btn, s.row, { gap: 8, justifyContent: 'center' }]} onPress={() => setEditing('new')}>
            <Ionicons name="add" size={20} color={C.accentText} />
            <Text style={s.btnText}>Agregar nueva rutina</Text>
          </TouchableOpacity>
        </>
      )}
    </ScrollView>
  );
}

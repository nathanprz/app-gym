import React, { useCallback, useMemo, useState } from 'react';
import { FlatList, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ExerciseRow from './ExerciseRow';
import { EXERCISES } from './exercises';
import { Exercise, GROUP_NAMES, Group } from './exTypes';
import { C, s } from './theme';

const norm = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const GROUPS = Object.keys(GROUP_NAMES) as Group[];
export type Kind = 'all' | 'compound' | 'isolation';

export function KindChips({ kind, onKind }: { kind: Kind; onKind: (k: Kind) => void }) {
  const opts: [Kind, string][] = [['all', 'Todos'], ['compound', 'Compuestos'], ['isolation', 'Aislados']];
  return (
    <View style={[s.row, { gap: 8 }]}>
      {opts.map(([k, l]) => (
        <TouchableOpacity key={k} onPress={() => onKind(k)} style={[s.btnGhost, { paddingVertical: 6, paddingHorizontal: 12 }, kind === k && { backgroundColor: C.accent }]}>
          <Text style={[s.btnGhostText, { fontSize: 13 }, kind === k && { color: C.accentText }]}>{l}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}
export { TypeTag } from './ExerciseRow';

/** Filtros + lista virtualizada. Se usa en la pestaña Ejercicios y al agregar ejercicios a una rutina. */
export function ExerciseList({ myEquipment, onPick, add, header }: { myEquipment?: string[]; onPick: (ex: Exercise) => void; add?: boolean; header?: React.ReactNode }) {
  const [q, setQ] = useState('');
  const [group, setGroup] = useState<Group | null>(null);
  const [kind, setKind] = useState<Kind>('all');
  const [mine, setMine] = useState(false);

  const list = useMemo(
    () =>
      EXERCISES.filter(
        (e) =>
          (!group || e.group === group) &&
          (kind === 'all' || (kind === 'compound') === e.compound) &&
          (!mine || !myEquipment || e.equip.every((x) => myEquipment.includes(x))) &&
          (!q || norm(e.name + ' ' + e.primary.join(' ')).includes(norm(q))),
      ),
    [q, group, kind, mine, myEquipment],
  );
  const render = useCallback(({ item }: { item: Exercise }) => <ExerciseRow ex={item} onPress={onPick} add={add} />, [onPick, add]);

  return (
    <View style={{ flex: 1 }}>
      <View style={{ padding: 12, paddingBottom: 6 }}>
        {header}
        <TextInput style={s.input} value={q} onChangeText={setQ} placeholder="Buscar ejercicio o músculo…" placeholderTextColor={C.dim} />
      </View>
      <View style={{ height: 44 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 12, gap: 8, alignItems: 'center' }}>
          {[null, ...GROUPS].map((g) => (
            <TouchableOpacity key={g ?? 'all'} onPress={() => setGroup(g)} style={[s.btnGhost, { paddingVertical: 6 }, group === g && { backgroundColor: C.accent }]}>
              <Text style={[s.btnGhostText, group === g && { color: C.accentText }]}>{g ? GROUP_NAMES[g] : 'Todos los músculos'}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
      <View style={{ paddingHorizontal: 12, paddingVertical: 8, gap: 8 }}>
        <KindChips kind={kind} onKind={setKind} />
        {myEquipment && (
          <TouchableOpacity onPress={() => setMine((v) => !v)} style={s.row}>
            <Ionicons name={mine ? 'checkbox' : 'square-outline'} size={20} color={mine ? C.accent : C.dim} />
            <Text style={{ color: mine ? C.accent : C.dim, fontWeight: '600', marginLeft: 6 }}>Solo con el equipo de mi gym</Text>
          </TouchableOpacity>
        )}
        <Text style={s.dim}>{list.length} ejercicios</Text>
      </View>
      <FlatList
        data={list}
        keyExtractor={(e) => e.id}
        renderItem={render}
        contentContainerStyle={{ padding: 12, paddingTop: 2, paddingBottom: 30 }}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={5}
        removeClippedSubviews
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <>
            {q.trim().length > 1 && !EXERCISES.some((e) => norm(e.name) === norm(q.trim())) && (
              <TouchableOpacity style={[s.card, s.row, { gap: 10, borderColor: C.accent }]} onPress={() => onPick({ custom: q.trim() } as unknown as Exercise)}>
                <Ionicons name="add-circle" size={26} color={C.accent} />
                <Text style={[s.text, { flex: 1 }]}>Agregar «{q.trim()}» como ejercicio propio</Text>
              </TouchableOpacity>
            )}
          </>
        }
        ListEmptyComponent={<Text style={s.dim}>No hay ejercicios con esos filtros.</Text>}
      />
    </View>
  );
}

type Props = { onPick: (ex: Exercise | { custom: string }) => void; onClose: () => void; myEquipment?: string[] };

export default function ExercisePicker({ onPick, onClose, myEquipment }: Props) {
  return (
    <View style={s.screen}>
      <ExerciseList
        myEquipment={myEquipment}
        add
        onPick={(e) => onPick('custom' in (e as object) ? ({ custom: (e as unknown as { custom: string }).custom }) : e)}
        header={
          <View style={[s.row, { justifyContent: 'space-between', marginBottom: 10 }]}>
            <TouchableOpacity onPress={onClose} style={[s.btnGhost, s.row, { gap: 4 }]}>
              <Ionicons name="chevron-back" size={16} color={C.text} />
              <Text style={s.btnGhostText}>Volver</Text>
            </TouchableOpacity>
            <Text style={s.h2}>Elegir ejercicio</Text>
            <View style={{ width: 80 }} />
          </View>
        }
      />
    </View>
  );
}

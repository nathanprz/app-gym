import React, { useMemo, useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Figure, { muscleGroups } from './Figure';
import { EXERCISES } from './exercises';
import { Exercise, GROUP_NAMES, Group } from './exTypes';
import { C, s } from './theme';

const norm = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const GROUPS = Object.keys(GROUP_NAMES) as Group[];
type Kind = 'all' | 'compound' | 'isolation';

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

export function TypeTag({ compound }: { compound: boolean }) {
  return (
    <View style={{ alignSelf: 'flex-start', backgroundColor: compound ? 'rgba(182,242,60,0.16)' : 'rgba(139,144,160,0.2)', borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2, marginTop: 4 }}>
      <Text style={{ color: compound ? C.accent : C.dim, fontSize: 11, fontWeight: '700' }}>{compound ? 'COMPUESTO' : 'AISLADO'}</Text>
    </View>
  );
}

type Props = { onPick: (ex: Exercise | { custom: string }) => void; onClose: () => void; myEquipment?: string[] };

export default function ExercisePicker({ onPick, onClose, myEquipment }: Props) {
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

  return (
    <View style={s.screen}>
      <View style={{ padding: 12, paddingBottom: 6 }}>
        <View style={[s.row, { justifyContent: 'space-between', marginBottom: 10 }]}>
          <TouchableOpacity onPress={onClose} style={[s.btnGhost, s.row, { gap: 4 }]}>
            <Ionicons name="chevron-back" size={16} color={C.text} />
            <Text style={s.btnGhostText}>Volver</Text>
          </TouchableOpacity>
          <Text style={s.h2}>Elegir ejercicio</Text>
          <View style={{ width: 80 }} />
        </View>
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
      </View>
      <ScrollView contentContainerStyle={{ padding: 12, paddingTop: 2 }} keyboardShouldPersistTaps="handled">
        {q.trim().length > 1 && !EXERCISES.some((e) => norm(e.name) === norm(q.trim())) && (
          <TouchableOpacity style={[s.card, s.row, { gap: 10, borderColor: C.accent }]} onPress={() => onPick({ custom: q.trim() })}>
            <Ionicons name="add-circle" size={26} color={C.accent} />
            <Text style={[s.text, { flex: 1 }]}>Agregar «{q.trim()}» como ejercicio propio</Text>
          </TouchableOpacity>
        )}
        {list.map((e) => (
          <TouchableOpacity key={e.id} style={[s.card, s.row, { gap: 12, padding: 10 }]} onPress={() => onPick(e)}>
            <Figure anim={e.anim} groups={muscleGroups(e)} size={64} playing={false} still={1} />
            <View style={{ flex: 1 }}>
              <Text style={s.h2}>{e.name}</Text>
              <Text style={[s.dim, { marginTop: 2 }]}>{GROUP_NAMES[e.group]} · {e.primary[0]}</Text>
              <TypeTag compound={e.compound} />
            </View>
            <Ionicons name="add-circle-outline" size={26} color={C.accent} />
          </TouchableOpacity>
        ))}
        {!list.length && <Text style={s.dim}>No hay ejercicios con esos filtros.</Text>}
      </ScrollView>
    </View>
  );
}

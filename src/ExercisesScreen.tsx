import React, { useMemo, useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import ExerciseDetail from './ExerciseDetail';
import Figure from './Figure';
import { EXERCISES } from './exercises';
import { GROUP_NAMES, Group } from './exTypes';
import { C, s } from './theme';

const norm = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const GROUPS = Object.keys(GROUP_NAMES) as Group[];

export default function ExercisesScreen({ myEquipment }: { myEquipment: string[] }) {
  const [q, setQ] = useState('');
  const [group, setGroup] = useState<Group | null>(null);
  const [onlyMine, setOnlyMine] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  const list = useMemo(
    () =>
      EXERCISES.filter(
        (e) =>
          (!group || e.group === group) &&
          (!onlyMine || e.equip.every((x) => myEquipment.includes(x))) &&
          (!q || norm(e.name + ' ' + e.primary.join(' ')).includes(norm(q))),
      ),
    [q, group, onlyMine, myEquipment],
  );

  const open = EXERCISES.find((e) => e.id === openId);
  if (open) return <ExerciseDetail ex={open} onClose={() => setOpenId(null)} />;

  return (
    <View style={s.screen}>
      <View style={{ padding: 16, paddingBottom: 4 }}>
        <Text style={s.h1}>Ejercicios</Text>
        <TextInput
          style={s.input}
          value={q}
          onChangeText={setQ}
          placeholder="Buscar ejercicio o músculo…"
          placeholderTextColor={C.dim}
        />
      </View>
      <View style={{ height: 46 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8, alignItems: 'center' }}>
          {[null, ...GROUPS].map((g) => (
            <TouchableOpacity
              key={g ?? 'all'}
              onPress={() => setGroup(g)}
              style={[s.btnGhost, { paddingVertical: 7 }, group === g && { backgroundColor: C.accent }]}
            >
              <Text style={[s.btnGhostText, group === g && { color: C.accentText }]}>{g ? GROUP_NAMES[g] : 'Todos'}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
      <TouchableOpacity style={{ paddingHorizontal: 16, paddingVertical: 8 }} onPress={() => setOnlyMine((v) => !v)}>
        <Text style={{ color: onlyMine ? C.accent : C.dim, fontWeight: '600' }}>
          {onlyMine ? '☑' : '☐'} Solo con el equipo de mi gym
        </Text>
      </TouchableOpacity>
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 4 }}>
        {list.map((e) => (
          <TouchableOpacity key={e.id} style={[s.card, s.row, { gap: 12 }]} onPress={() => setOpenId(e.id)}>
            <Figure anim={e.anim} size={84} playing={false} still={1} />
            <View style={{ flex: 1 }}>
              <Text style={s.h2}>{e.name}</Text>
              <Text style={[s.dim, { marginTop: 3 }]}>{GROUP_NAMES[e.group]} · {e.primary[0]}</Text>
            </View>
          </TouchableOpacity>
        ))}
        {!list.length && <Text style={s.dim}>No hay ejercicios con esos filtros.</Text>}
      </ScrollView>
    </View>
  );
}

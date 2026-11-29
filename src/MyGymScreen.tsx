import React, { useState } from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Figure, { muscleGroups } from './Figure';
import { EQUIPMENT_GROUPS, PRESETS } from './equipment';
import { EXERCISES, byId } from './exercises';
import { MACHINES } from './machines';
import { GOAL_LABEL, buildPlan } from './planner';
import { Goal, Level, Routine, Settings } from './store';
import { C, s } from './theme';

type Props = { settings: Settings; onSettings: (x: Settings) => void; onApply: (r: Routine[]) => void };

function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={[s.btnGhost, { paddingVertical: 8 }, on && { backgroundColor: C.accent }]}>
      <Text style={[s.btnGhostText, on && { color: C.accentText }]}>{label}</Text>
    </TouchableOpacity>
  );
}

function Thumb({ id, size }: { id: string; size: number }) {
  const m = MACHINES[id];
  const ex = m?.ex ? byId(m.ex) : undefined;
  if (ex) return <Figure anim={ex.anim} groups={muscleGroups(ex)} size={size} playing={false} still={1} />;
  return (
    <View style={{ width: size, height: size, borderRadius: 12, backgroundColor: '#15171B', alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={(m?.icon ?? 'fitness') as keyof typeof Ionicons.glyphMap} size={size * 0.5} color={C.dim} />
    </View>
  );
}

function EquipCard({ id, name, on, onToggle }: { id: string; name: string; on: boolean; onToggle: () => void }) {
  const [open, setOpen] = useState(false);
  const m = MACHINES[id];
  const ex = m?.ex ? byId(m.ex) : undefined;
  const uses = EXERCISES.filter((e) => e.equip.includes(id)).slice(0, 8);
  return (
    <View style={[s.card, { padding: 10 }, on && { borderColor: C.accent }]}>
      <TouchableOpacity style={[s.row, { gap: 12 }]} onPress={() => setOpen((v) => !v)} activeOpacity={0.8}>
        <Thumb id={id} size={78} />
        <View style={{ flex: 1 }}>
          <Text style={s.h2}>{name}</Text>
          <Text style={[s.dim, { marginTop: 3, lineHeight: 17 }]} numberOfLines={open ? undefined : 2}>{m?.desc ?? ''}</Text>
          <View style={[s.row, { marginTop: 4, gap: 4 }]}>
            <Text style={{ color: C.accent, fontSize: 12, fontWeight: '700' }}>{open ? 'Ocultar' : 'Cómo se usa'}</Text>
            <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={14} color={C.accent} />
          </View>
        </View>
        <TouchableOpacity onPress={onToggle} hitSlop={10} style={{ padding: 4 }}>
          <Ionicons name={on ? 'checkbox' : 'square-outline'} size={30} color={on ? C.accent : C.dim} />
        </TouchableOpacity>
      </TouchableOpacity>

      {open && m && (
        <View style={{ marginTop: 12 }}>
          {ex && (
            <View style={{ alignItems: 'center', marginBottom: 10 }}>
              <Figure anim={ex.anim} groups={muscleGroups(ex)} size={220} />
              <Text style={[s.dim, { marginTop: 4 }]}>Ejemplo: {ex.name}</Text>
            </View>
          )}
          <Text style={[s.h2, { marginBottom: 6 }]}>Cómo se usa</Text>
          {m.uso.map((u, i) => (
            <Text key={i} style={[s.text, { marginBottom: 5, lineHeight: 21 }]}>{i + 1}. {u}</Text>
          ))}
          {!!m.ojo && (
            <View style={[s.row, { gap: 8, marginTop: 6, alignItems: 'flex-start' }]}>
              <Ionicons name="warning-outline" size={18} color="#F2C94C" />
              <Text style={{ color: '#F2C94C', flex: 1, lineHeight: 19 }}>{m.ojo}</Text>
            </View>
          )}
          {uses.length > 0 && (
            <>
              <Text style={[s.h2, { marginTop: 12, marginBottom: 6 }]}>Ejercicios que puedes hacer</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {uses.map((u) => (
                  <View key={u.id} style={{ backgroundColor: C.card2, borderRadius: 8, paddingHorizontal: 9, paddingVertical: 5 }}>
                    <Text style={{ color: C.text, fontSize: 12 }}>{u.name}</Text>
                  </View>
                ))}
              </View>
            </>
          )}
        </View>
      )}
    </View>
  );
}

export default function MyGymScreen({ settings, onSettings, onApply }: Props) {
  const [preview, setPreview] = useState<{ routines: Routine[]; notes: string[] } | null>(null);
  const [open, setOpen] = useState<string | null>(EQUIPMENT_GROUPS[0].title);

  const toggle = (id: string) =>
    onSettings({ ...settings, equipment: settings.equipment.includes(id) ? settings.equipment.filter((x) => x !== id) : [...settings.equipment, id] });

  const apply = () => {
    if (!preview) return;
    Alert.alert('Agregar al plan', 'Se agregarán estas rutinas a las que ya tienes. ¿Continuar?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Agregar',
        onPress: () => {
          onApply(preview.routines);
          setPreview(null);
        },
      },
    ]);
  };

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.pad}>
      <Text style={s.h1}>Mi gym</Text>
      <Text style={[s.dim, { marginBottom: 12, lineHeight: 19 }]}>
        Marca lo que tiene tu gimnasio. Toca una máquina para ver cómo es y cómo se usa. Con eso la app te sugiere rutinas.
      </Text>

      <Text style={[s.h2, { marginBottom: 8 }]}>Atajos</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
        {PRESETS.map((p) => (
          <Chip key={p.name} label={p.name} on={false} onPress={() => onSettings({ ...settings, equipment: p.ids })} />
        ))}
      </View>

      <Text style={[s.h2, { marginBottom: 8 }]}>Máquinas y equipo ({settings.equipment.length} marcados)</Text>
      {EQUIPMENT_GROUPS.map((g) => {
        const count = g.items.filter((i) => settings.equipment.includes(i.id)).length;
        const isOpen = open === g.title;
        return (
          <View key={g.title} style={{ marginBottom: 6 }}>
            <TouchableOpacity onPress={() => setOpen(isOpen ? null : g.title)} style={[s.card, s.row, { justifyContent: 'space-between', marginBottom: isOpen ? 8 : 6, backgroundColor: C.card2 }]}>
              <Text style={s.h2}>{g.title}</Text>
              <View style={[s.row, { gap: 6 }]}>
                <Text style={s.dim}>{count}/{g.items.length}</Text>
                <Ionicons name={isOpen ? 'chevron-up' : 'chevron-down'} size={18} color={C.dim} />
              </View>
            </TouchableOpacity>
            {isOpen && g.items.map((it) => <EquipCard key={it.id} id={it.id} name={it.name} on={settings.equipment.includes(it.id)} onToggle={() => toggle(it.id)} />)}
          </View>
        );
      })}

      <Text style={[s.h2, { marginVertical: 8 }]}>Días por semana</Text>
      <View style={[s.row, { gap: 8 }]}>
        {[2, 3, 4, 5, 6].map((d) => (
          <Chip key={d} label={String(d)} on={settings.days === d} onPress={() => onSettings({ ...settings, days: d })} />
        ))}
      </View>

      <Text style={[s.h2, { marginVertical: 8 }]}>Objetivo</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {(Object.keys(GOAL_LABEL) as Goal[]).map((g) => (
          <Chip key={g} label={GOAL_LABEL[g]} on={settings.goal === g} onPress={() => onSettings({ ...settings, goal: g })} />
        ))}
      </View>

      <Text style={[s.h2, { marginVertical: 8 }]}>Nivel</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {(['principiante', 'intermedio', 'avanzado'] as Level[]).map((l) => (
          <Chip key={l} label={l[0].toUpperCase() + l.slice(1)} on={settings.level === l} onPress={() => onSettings({ ...settings, level: l })} />
        ))}
      </View>

      <TouchableOpacity style={[s.btn, { marginTop: 20 }]} onPress={() => setPreview(buildPlan(settings))}>
        <Text style={s.btnText}>Sugerirme una rutina con mi equipo</Text>
      </TouchableOpacity>

      {preview && (
        <View style={{ marginTop: 16 }}>
          <Text style={s.h2}>Plan semanal sugerido</Text>
          {preview.routines.map((r) => (
            <View key={r.id} style={[s.card, { marginTop: 10 }]}>
              <Text style={s.h2}>{r.name}</Text>
              {r.exercises.map((e, i) => (
                <Text key={i} style={[s.text, { marginTop: 4 }]}>{e.name} — {e.sets}×{e.reps}</Text>
              ))}
              {!r.exercises.length && <Text style={s.dim}>Sin ejercicios disponibles con tu equipo.</Text>}
            </View>
          ))}
          <View style={s.card}>
            <Text style={[s.h2, { marginBottom: 6 }]}>Notas</Text>
            {preview.notes.map((n, i) => (
              <Text key={i} style={[s.dim, { marginBottom: 4, lineHeight: 19 }]}>• {n}</Text>
            ))}
          </View>
          <TouchableOpacity style={s.btn} onPress={apply}>
            <Text style={s.btnText}>Agregar a mis rutinas</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

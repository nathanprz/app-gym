import React, { useState } from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { EQUIPMENT_GROUPS, PRESETS } from './equipment';
import { GOAL_LABEL, buildPlan } from './planner';
import { Goal, Level, Routine, Settings } from './store';
import { C, s } from './theme';

type Props = {
  settings: Settings;
  onSettings: (x: Settings) => void;
  onApply: (r: Routine[]) => void;
};

function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={[s.btnGhost, { paddingVertical: 8 }, on && { backgroundColor: C.accent }]}>
      <Text style={[s.btnGhostText, on && { color: C.accentText }]}>{label}</Text>
    </TouchableOpacity>
  );
}

export default function MyGymScreen({ settings, onSettings, onApply }: Props) {
  const [preview, setPreview] = useState<{ routines: Routine[]; notes: string[] } | null>(null);
  const [open, setOpen] = useState<string | null>(EQUIPMENT_GROUPS[0].title);

  const toggle = (id: string) =>
    onSettings({
      ...settings,
      equipment: settings.equipment.includes(id) ? settings.equipment.filter((x) => x !== id) : [...settings.equipment, id],
    });

  const generate = () => setPreview(buildPlan(settings));

  const apply = () => {
    if (!preview) return;
    Alert.alert('Reemplazar rutinas', 'Se reemplazarán tus rutinas actuales por este plan. ¿Continuar?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Aplicar',
        onPress: () => {
          onApply(preview.routines);
          setPreview(null);
          Alert.alert('Listo', 'Tu plan está en la pestaña Rutinas.');
        },
      },
    ]);
  };

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.pad}>
      <Text style={s.h1}>Mi gym</Text>
      <Text style={[s.dim, { marginBottom: 12, lineHeight: 19 }]}>
        Marca las máquinas y el equipo que tiene tu gimnasio. La app arma tu rutina solo con lo que tienes.
      </Text>

      <Text style={[s.h2, { marginBottom: 8 }]}>Atajos</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
        {PRESETS.map((p) => (
          <Chip key={p.name} label={p.name} on={false} onPress={() => onSettings({ ...settings, equipment: p.ids })} />
        ))}
      </View>

      <Text style={[s.h2, { marginBottom: 8 }]}>Equipo ({settings.equipment.length} marcados)</Text>
      {EQUIPMENT_GROUPS.map((g) => {
        const count = g.items.filter((i) => settings.equipment.includes(i.id)).length;
        const isOpen = open === g.title;
        return (
          <View key={g.title} style={s.card}>
            <TouchableOpacity onPress={() => setOpen(isOpen ? null : g.title)} style={[s.row, { justifyContent: 'space-between' }]}>
              <Text style={s.h2}>{g.title}</Text>
              <Text style={s.dim}>{count}/{g.items.length} {isOpen ? '▲' : '▼'}</Text>
            </TouchableOpacity>
            {isOpen &&
              g.items.map((it) => {
                const on = settings.equipment.includes(it.id);
                return (
                  <TouchableOpacity key={it.id} onPress={() => toggle(it.id)} style={[s.row, { paddingVertical: 9 }]}>
                    <Text style={{ color: on ? C.accent : C.dim, fontSize: 20, width: 30 }}>{on ? '☑' : '☐'}</Text>
                    <Text style={s.text}>{it.name}</Text>
                  </TouchableOpacity>
                );
              })}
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

      <TouchableOpacity style={[s.btn, { marginTop: 20 }]} onPress={generate}>
        <Text style={s.btnText}>Generar mi rutina</Text>
      </TouchableOpacity>

      {preview && (
        <View style={{ marginTop: 16 }}>
          <Text style={s.h2}>Tu plan semanal</Text>
          {preview.routines.map((r) => (
            <View key={r.id} style={[s.card, { marginTop: 10 }]}>
              <Text style={s.h2}>{r.name}</Text>
              {r.exercises.map((e, i) => (
                <Text key={i} style={[s.text, { marginTop: 4 }]}>
                  {e.name} — {e.sets}×{e.reps}
                </Text>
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
            <Text style={s.btnText}>Usar este plan</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

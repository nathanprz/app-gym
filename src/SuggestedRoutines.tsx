import React, { useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RoutineTable } from './RoutineBuilder';
import { GOAL_LABEL, buildPlan } from './planner';
import { Goal, Level, Routine, Settings } from './store';
import { C, s } from './theme';

type Props = { settings: Settings; onSettings: (x: Settings) => void; onAdd: (r: Routine[]) => void; onClose: () => void };

function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={[s.btnGhost, { paddingVertical: 8 }, on && { backgroundColor: C.accent }]}>
      <Text style={[s.btnGhostText, on && { color: C.accentText }]}>{label}</Text>
    </TouchableOpacity>
  );
}

/** Rutinas sugeridas: totalmente opcional. */
export default function SuggestedRoutines({ settings, onSettings, onAdd, onClose }: Props) {
  const [preview, setPreview] = useState<{ routines: Routine[]; notes: string[] } | null>(null);
  const [added, setAdded] = useState<string[]>([]);

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.pad}>
      <TouchableOpacity onPress={onClose} style={[s.btnGhost, s.row, { gap: 4, alignSelf: 'flex-start', marginBottom: 10 }]}>
        <Ionicons name="chevron-back" size={16} color={C.text} />
        <Text style={s.btnGhostText}>Volver</Text>
      </TouchableOpacity>
      <Text style={s.h1}>Rutinas sugeridas</Text>
      <Text style={[s.dim, { lineHeight: 19, marginBottom: 14 }]}>
        Es opcional. Si ya sabes qué entrenar, ignora esta pantalla. Si no, te armo una semana con el equipo que marcaste en «Mi gym» ({settings.equipment.length} marcados). Tú decides qué agregar.
      </Text>

      <Text style={[s.h2, { marginBottom: 8 }]}>¿Cuántos días entrenas?</Text>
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

      <TouchableOpacity style={[s.btn, { marginTop: 18 }]} onPress={() => { setPreview(buildPlan(settings)); setAdded([]); }}>
        <Text style={s.btnText}>Ver sugerencia</Text>
      </TouchableOpacity>

      {preview && (
        <View style={{ marginTop: 16 }}>
          {preview.routines.map((r) => (
            <View key={r.id} style={s.card}>
              <Text style={[s.h2, { marginBottom: 8 }]}>{r.name}</Text>
              {r.exercises.length ? <RoutineTable exercises={r.exercises} /> : <Text style={s.dim}>Sin ejercicios disponibles con tu equipo.</Text>}
              {r.exercises.length > 0 && (
                <TouchableOpacity
                  disabled={added.includes(r.id)}
                  style={[s.btnGhost, { marginTop: 10 }, added.includes(r.id) && { opacity: 0.6 }]}
                  onPress={() => { onAdd([r]); setAdded((a) => [...a, r.id]); }}
                >
                  <Text style={s.btnGhostText}>{added.includes(r.id) ? '✓ Agregada a tus rutinas' : 'Agregar esta rutina'}</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
          <View style={s.card}>
            <Text style={[s.h2, { marginBottom: 6 }]}>Notas</Text>
            {preview.notes.map((n, i) => (
              <Text key={i} style={[s.dim, { marginBottom: 4, lineHeight: 19 }]}>• {n}</Text>
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

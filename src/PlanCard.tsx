import React, { useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Settings, WorkoutLog } from './store';
import { nextPlanned, workoutsThisWeek } from './tools';
import { C, s } from './theme';

const ORDER = [1, 2, 3, 4, 5, 6, 0];
const LABEL: Record<number, string> = { 1: 'L', 2: 'M', 3: 'X', 4: 'J', 5: 'V', 6: 'S', 0: 'D' };

type Props = { settings: Settings; onSettings: (x: Settings) => void; logs: WorkoutLog[] };

export default function PlanCard({ settings, onSettings, logs }: Props) {
  const [edit, setEdit] = useState(false);
  const goal = settings.weekdays?.length || settings.days;
  const done = workoutsThisWeek(logs);
  const next = nextPlanned(settings.weekdays);
  const pct = Math.min(1, done / Math.max(goal, 1));

  const toggleDay = (d: number) => {
    const cur = settings.weekdays ?? [];
    onSettings({ ...settings, weekdays: cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d] });
  };

  return (
    <View style={[s.card, { borderColor: C.accent }]}>
      <View style={[s.row, { justifyContent: 'space-between' }]}>
        <Text style={s.h2}>Tu semana</Text>
        <Text style={{ color: C.accent, fontWeight: '800' }}>{done} / {goal}</Text>
      </View>
      <View style={{ height: 8, backgroundColor: C.card2, borderRadius: 4, marginVertical: 8 }}>
        <View style={{ width: `${pct * 100}%`, height: 8, backgroundColor: done >= goal ? C.accent : '#F2C94C', borderRadius: 4 }} />
      </View>
      <Text style={s.text}>
        {done >= goal
          ? '¡Meta semanal cumplida! Descansa y recupera.'
          : next
            ? next.today
              ? `Hoy toca entrenar${settings.time ? ` a las ${settings.time}` : ''}${settings.place ? ` en ${settings.place}` : ''}.`
              : `Próximo entreno: ${next.name}${settings.time ? ` a las ${settings.time}` : ''}.`
            : 'Elige tus días de entreno: planificar cuándo y dónde ayuda a cumplir.'}
      </Text>
      {!!settings.ifThen && !edit && <Text style={[s.dim, { marginTop: 6, lineHeight: 18 }]}>Tu plan B: {settings.ifThen}</Text>}

      <TouchableOpacity onPress={() => setEdit((v) => !v)} style={{ marginTop: 8 }}>
        <Text style={{ color: C.accent, fontWeight: '700' }}>{edit ? 'Cerrar' : 'Planificar mi semana'}</Text>
      </TouchableOpacity>

      {edit && (
        <View style={{ marginTop: 10 }}>
          <Text style={[s.dim, { marginBottom: 6 }]}>¿Qué días entrenas?</Text>
          <View style={[s.row, { gap: 6, marginBottom: 12 }]}>
            {ORDER.map((d) => {
              const on = settings.weekdays?.includes(d);
              return (
                <TouchableOpacity key={d} onPress={() => toggleDay(d)} style={[s.btnGhost, { paddingHorizontal: 12 }, on && { backgroundColor: C.accent }]}>
                  <Text style={[s.btnGhostText, on && { color: C.accentText }]}>{LABEL[d]}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <View style={[s.row, { gap: 8 }]}>
            <TextInput style={[s.input, { flex: 1 }]} value={settings.time ?? ''} onChangeText={(t) => onSettings({ ...settings, time: t })} placeholder="Hora (18:30)" placeholderTextColor={C.dim} />
            <TextInput style={[s.input, { flex: 1 }]} value={settings.place ?? ''} onChangeText={(t) => onSettings({ ...settings, place: t })} placeholder="Dónde" placeholderTextColor={C.dim} />
          </View>
          <Text style={[s.dim, { marginTop: 12, marginBottom: 6, lineHeight: 18 }]}>Plan B: «Si pasa X, entonces hago Y». Prever el obstáculo ayuda a no saltarte el entreno.</Text>
          <TextInput
            style={[s.input, { minHeight: 60, textAlignVertical: 'top' }]}
            multiline
            value={settings.ifThen ?? ''}
            onChangeText={(t) => onSettings({ ...settings, ifThen: t })}
            placeholder="Si salgo tarde del trabajo, entonces hago la versión corta de 2 ejercicios"
            placeholderTextColor={C.dim}
          />
        </View>
      )}
    </View>
  );
}

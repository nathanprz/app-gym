import React, { useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { BodyEntry, Habit } from './store';
import { dayKey, daysAgoKey } from './tools';
import { C, s } from './theme';

type Props = { habits: Habit[]; onHabits: (h: Habit[]) => void; body: BodyEntry[] };

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

export default function HabitsPanel({ habits, onHabits, body }: Props) {
  const today = dayKey();
  const cur = habits.find((h) => h.date === today);
  const [sleep, setSleep] = useState(cur?.sleep !== undefined ? String(cur.sleep) : '');
  const [protein, setProtein] = useState(cur?.protein !== undefined ? String(cur.protein) : '');

  const sorted = [...body].sort((a, b) => a.date.localeCompare(b.date));
  const kg = sorted.length ? sorted[sorted.length - 1].weight : null;
  const target = kg ? Math.round(kg * 1.6) : null;

  const last7 = habits.filter((h) => h.date >= daysAgoKey(6));
  const sleepAvg = avg(last7.filter((h) => h.sleep !== undefined).map((h) => h.sleep as number));
  const protAvg = avg(last7.filter((h) => h.protein !== undefined).map((h) => h.protein as number));

  const save = () => {
    const sl = Number(sleep.replace(',', '.'));
    const pr = Number(protein.replace(',', '.'));
    const entry: Habit = { date: today, ...(sl > 0 && sl <= 16 ? { sleep: sl } : {}), ...(pr > 0 && pr < 600 ? { protein: pr } : {}) };
    onHabits([...habits.filter((h) => h.date !== today), entry]);
  };

  return (
    <View>
      <Text style={[s.h2, { marginVertical: 8 }]}>Hábitos de recuperación</Text>
      <View style={s.card}>
        <Text style={[s.dim, { marginBottom: 10, lineHeight: 18 }]}>
          Lo que haces fuera del gym también cuenta. Apunta hoy cuánto dormiste y cuánta proteína comiste.
        </Text>
        <View style={[s.row, { gap: 8 }]}>
          <TextInput style={[s.input, { flex: 1 }]} keyboardType="decimal-pad" value={sleep} onChangeText={setSleep} placeholder="Sueño (h)" placeholderTextColor={C.dim} />
          <TextInput style={[s.input, { flex: 1 }]} keyboardType="decimal-pad" value={protein} onChangeText={setProtein} placeholder="Proteína (g)" placeholderTextColor={C.dim} />
          <TouchableOpacity style={s.btn} onPress={save}>
            <Text style={s.btnText}>Guardar</Text>
          </TouchableOpacity>
        </View>
        <View style={{ marginTop: 12 }}>
          <Text style={s.text}>
            Sueño medio (7 días): <Text style={{ color: sleepAvg !== null && sleepAvg < 7 ? '#F2C94C' : C.accent, fontWeight: '800' }}>{sleepAvg !== null ? `${sleepAvg.toFixed(1)} h` : '—'}</Text>
          </Text>
          <Text style={[s.dim, { marginBottom: 6 }]}>Para adultos se recomienda dormir 7 h o más. Con poco sueño, la fuerza en ejercicios compuestos puede bajar: ajusta la carga según el RIR.</Text>
          <Text style={s.text}>
            Proteína media (7 días): <Text style={{ color: C.accent, fontWeight: '800' }}>{protAvg !== null ? `${Math.round(protAvg)} g` : '—'}</Text>
            {target ? <Text style={s.dim}>  ·  objetivo ≈ {target} g</Text> : null}
          </Text>
          <Text style={s.dim}>
            {target ? 'Objetivo = 1,6 g por kg de tu peso: a partir de ahí, comer más proteína no aportó más masa magra en los estudios agrupados.' : 'Registra tu peso arriba para calcular tu objetivo de proteína (≈1,6 g por kg).'}
          </Text>
        </View>
      </View>
    </View>
  );
}

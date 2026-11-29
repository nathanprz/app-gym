import React, { useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { bodyTrend } from './analysis';
import { BodyEntry, Goal, Habit } from './store';
import { dayKey, daysAgoKey } from './tools';
import { C, s } from './theme';

type Props = { habits: Habit[]; onHabits: (h: Habit[]) => void; body: BodyEntry[]; goal?: Goal };

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const num = (v: string) => Number(v.replace(',', '.'));
const ENERGY = ['Muy baja', 'Baja', 'Normal', 'Buena', 'Excelente'];

function Stat({ icon, label, value, hint, color }: { icon: string; label: string; value: string; hint?: string; color?: string }) {
  return (
    <View style={{ flex: 1, minWidth: '46%', backgroundColor: C.card2, borderRadius: 12, padding: 10 }}>
      <View style={[s.row, { gap: 5 }]}>
        <Ionicons name={icon as keyof typeof Ionicons.glyphMap} size={14} color={C.dim} />
        <Text style={[s.dim, { fontSize: 11 }]}>{label.toUpperCase()}</Text>
      </View>
      <Text style={{ color: color ?? C.accent, fontSize: 20, fontWeight: '800', marginTop: 2 }}>{value}</Text>
      {!!hint && <Text style={{ color: C.dim, fontSize: 11 }}>{hint}</Text>}
    </View>
  );
}

export default function HabitsPanel({ habits, onHabits, body, goal }: Props) {
  const today = dayKey();
  const cur = habits.find((h) => h.date === today);
  const [sleep, setSleep] = useState(cur?.sleep !== undefined ? String(cur.sleep) : '');
  const [protein, setProtein] = useState(cur?.protein !== undefined ? String(cur.protein) : '');
  const [water, setWater] = useState(cur?.water !== undefined ? String(cur.water) : '');
  const [calories, setCalories] = useState(cur?.calories !== undefined ? String(cur.calories) : '');
  const [energy, setEnergy] = useState<number | undefined>(cur?.energy);
  const [saved, setSaved] = useState(false);

  const sorted = [...body].sort((a, b) => a.date.localeCompare(b.date));
  const kg = sorted.length ? sorted[sorted.length - 1].weight : null;
  const protTarget = kg ? Math.round(kg * 1.6) : null;
  const waterTarget = kg ? Math.round((kg * 35) / 100) / 10 : null; // litros (~35 ml/kg, referencia general)

  const since = daysAgoKey(6);
  const last7 = habits.filter((h) => h.date >= since);
  const pick = (f: keyof Habit) => last7.filter((h) => h[f] !== undefined).map((h) => h[f] as number);
  const sleepAvg = avg(pick('sleep'));
  const protAvg = avg(pick('protein'));
  const waterAvg = avg(pick('water'));
  const calAvg = avg(pick('calories'));
  const enAvg = avg(pick('energy'));
  const trend = bodyTrend(body);

  const save = () => {
    const e: Habit = { date: today };
    const sl = num(sleep), pr = num(protein), wa = num(water), ca = num(calories);
    if (sl > 0 && sl <= 16) e.sleep = sl;
    if (pr > 0 && pr < 600) e.protein = pr;
    if (wa > 0 && wa < 12) e.water = wa;
    if (ca > 0 && ca < 12000) e.calories = ca;
    if (energy) e.energy = energy;
    onHabits([...habits.filter((h) => h.date !== today), e]);
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  // Lectura de comida y peso (orientación general, no consejo médico)
  let food: string | null = null;
  if (trend && kg) {
    const pct = (trend.perWeek / kg) * 100;
    if (goal === 'hipertrofia') {
      if (pct < -0.1) food = `Tu peso baja ${Math.abs(trend.perWeek).toFixed(2)} kg por semana. Si quieres ganar músculo, probablemente te falta comer un poco más.`;
      else if (pct > 0.5) food = `Subes ${trend.perWeek.toFixed(2)} kg por semana. Es rápido: parte puede ser grasa. Muchos entrenadores sugieren subir entre 0,25 % y 0,5 % del peso por semana.`;
      else food = `Subes ${trend.perWeek.toFixed(2)} kg por semana, un ritmo razonable para ganar músculo.`;
    } else food = `Tu peso cambia ${trend.perWeek >= 0 ? '+' : ''}${trend.perWeek.toFixed(2)} kg por semana (últimas 4 semanas).`;
  }

  return (
    <View>
      <Text style={[s.h2, { marginVertical: 8 }]}>Hábitos de recuperación y comida</Text>
      <View style={s.card}>
        <Text style={[s.dim, { marginBottom: 10, lineHeight: 18 }]}>Lo que haces fuera del gym también cuenta. Anota hoy lo que quieras: todo es opcional.</Text>
        <View style={[s.row, { gap: 8, marginBottom: 8 }]}>
          <TextInput style={[s.input, { flex: 1, width: 0 }]} keyboardType="decimal-pad" value={sleep} onChangeText={setSleep} placeholder="Sueño (horas)" placeholderTextColor={C.dim} />
          <TextInput style={[s.input, { flex: 1, width: 0 }]} keyboardType="decimal-pad" value={protein} onChangeText={setProtein} placeholder="Proteína (g)" placeholderTextColor={C.dim} />
        </View>
        <View style={[s.row, { gap: 8, marginBottom: 10 }]}>
          <TextInput style={[s.input, { flex: 1, width: 0 }]} keyboardType="decimal-pad" value={water} onChangeText={setWater} placeholder="Agua (litros)" placeholderTextColor={C.dim} />
          <TextInput style={[s.input, { flex: 1, width: 0 }]} keyboardType="decimal-pad" value={calories} onChangeText={setCalories} placeholder="Calorías (kcal)" placeholderTextColor={C.dim} />
        </View>
        <Text style={[s.dim, { marginBottom: 6 }]}>¿Cómo está tu energía hoy?</Text>
        <View style={[s.row, { gap: 6, marginBottom: 12 }]}>
          {[1, 2, 3, 4, 5].map((n) => (
            <TouchableOpacity key={n} onPress={() => setEnergy(n)} style={[s.btnGhost, { flex: 1, paddingVertical: 8, paddingHorizontal: 2 }, energy === n && { backgroundColor: C.accent }]}>
              <Text style={[s.btnGhostText, { fontSize: 15 }, energy === n && { color: C.accentText }]}>{n}</Text>
            </TouchableOpacity>
          ))}
        </View>
        {energy && <Text style={[s.dim, { marginTop: -6, marginBottom: 10 }]}>{ENERGY[energy - 1]}</Text>}
        <TouchableOpacity style={s.btn} onPress={save}>
          <Text style={s.btnText}>{saved ? '¡Guardado!' : 'Guardar el día de hoy'}</Text>
        </TouchableOpacity>
      </View>

      <View style={s.card}>
        <Text style={[s.h2, { marginBottom: 8 }]}>Tus últimos 7 días</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Stat icon="moon" label="Sueño" value={sleepAvg !== null ? `${sleepAvg.toFixed(1)} h` : '—'} hint="adultos: 7 h o más" color={sleepAvg !== null && sleepAvg < 7 ? '#F2C94C' : C.accent} />
          <Stat icon="nutrition" label="Proteína" value={protAvg !== null ? `${Math.round(protAvg)} g` : '—'} hint={protTarget ? `objetivo ≈ ${protTarget} g` : 'registra tu peso'} />
          <Stat icon="water" label="Agua" value={waterAvg !== null ? `${waterAvg.toFixed(1)} L` : '—'} hint={waterTarget ? `referencia ≈ ${waterTarget} L` : 'registra tu peso'} />
          <Stat icon="flame" label="Calorías" value={calAvg !== null ? `${Math.round(calAvg)}` : '—'} hint="promedio diario" />
          <Stat icon="battery-charging" label="Energía" value={enAvg !== null ? `${enAvg.toFixed(1)} / 5` : '—'} hint="cómo te sientes" color={enAvg !== null && enAvg < 2.5 ? '#F2C94C' : C.accent} />
        </View>
        {sleepAvg !== null && sleepAvg < 7 && (
          <Text style={{ color: C.text, marginTop: 10, lineHeight: 20 }}>Duermes poco. Con varias noches así la fuerza en ejercicios compuestos puede bajar: ajusta la carga según tu RIR.</Text>
        )}
        {enAvg !== null && enAvg < 2.5 && (
          <Text style={{ color: C.text, marginTop: 8, lineHeight: 20 }}>Tu energía está baja. Revisa el sueño y la comida, y considera un día de descanso extra.</Text>
        )}
        {!!food && <Text style={{ color: C.text, marginTop: 8, lineHeight: 20 }}>{food}</Text>}
        <Text style={[s.dim, { marginTop: 10, fontSize: 11, lineHeight: 16 }]}>Referencias generales, no un consejo médico ni nutricional. El agua y las calorías ideales varían según la persona.</Text>
      </View>
    </View>
  );
}

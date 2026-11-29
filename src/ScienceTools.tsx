import React, { useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C, s } from './theme';

const n = (v: string) => Number(v.replace(',', '.')) || 0;

function Tool({ icon, title, sub, children }: { icon: string; title: string; sub?: string; children: React.ReactNode }) {
  return (
    <View style={s.card}>
      <View style={[s.row, { gap: 10, marginBottom: 10 }]}>
        <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(182,242,60,0.15)', alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={icon as keyof typeof Ionicons.glyphMap} size={20} color={C.accent} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.h2}>{title}</Text>
          {!!sub && <Text style={[s.dim, { fontSize: 12 }]}>{sub}</Text>}
        </View>
      </View>
      {children}
    </View>
  );
}

const Field = ({ label, value, onChange, ph }: { label: string; value: string; onChange: (v: string) => void; ph?: string }) => (
  <View style={{ flex: 1 }}>
    <Text style={[s.dim, { marginBottom: 4, fontSize: 12 }]}>{label}</Text>
    <TextInput style={[s.input, { width: '100%' }]} keyboardType="decimal-pad" value={value} onChangeText={onChange} placeholder={ph} placeholderTextColor={C.dim} />
  </View>
);

const Result = ({ big, small }: { big: string; small?: string }) => (
  <View style={{ backgroundColor: C.card2, borderRadius: 12, padding: 12, marginTop: 10 }}>
    <Text style={{ color: C.accent, fontSize: 24, fontWeight: '800' }}>{big}</Text>
    {!!small && <Text style={{ color: C.dim, marginTop: 2, lineHeight: 18, fontSize: 12.5 }}>{small}</Text>}
  </View>
);

function OneRM() {
  const [w, setW] = useState('');
  const [r, setR] = useState('');
  const W = n(w), R = n(r);
  const rm = W > 0 && R > 0 && R <= 30 ? (R <= 1 ? W : W * (1 + R / 30)) : 0;
  return (
    <Tool icon="barbell" title="Tu máximo estimado (1RM)" sub="Cuánto podrías levantar una sola vez">
      <View style={[s.row, { gap: 8 }]}>
        <Field label="Peso (kg)" value={w} onChange={setW} ph="60" />
        <Field label="Repeticiones" value={r} onChange={setR} ph="8" />
      </View>
      {rm > 0 && (
        <>
          <Result big={`${Math.round(rm * 2) / 2} kg`} small="Estimación con la fórmula de Epley. Es aproximada: sirve de guía, no la uses para probar tu máximo real sin ayuda." />
          <View style={{ marginTop: 10, borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: C.border }}>
            {[[3, 'fuerza'], [5, 'fuerza'], [8, 'músculo'], [10, 'músculo'], [12, 'músculo'], [15, 'resistencia']].map(([reps, goal]) => (
              <View key={reps as number} style={[s.row, { paddingVertical: 8, paddingHorizontal: 10, borderTopWidth: 1, borderTopColor: C.border }]}>
                <Text style={{ color: C.text, width: 80 }}>{reps} reps</Text>
                <Text style={{ color: C.accent, fontWeight: '800', flex: 1 }}>{Math.round(((rm / (1 + (reps as number) / 30)) * 2)) / 2} kg</Text>
                <Text style={{ color: C.dim }}>{goal as string}</Text>
              </View>
            ))}
          </View>
        </>
      )}
    </Tool>
  );
}

const Pill = ({ on, label, onPress }: { on: boolean; label: string; onPress: () => void }) => (
  <TouchableOpacity onPress={onPress} style={[s.btnGhost, { paddingVertical: 7, paddingHorizontal: 11 }, on && { backgroundColor: C.accent }]}>
    <Text style={[s.btnGhostText, { fontSize: 13 }, on && { color: C.accentText }]}>{label}</Text>
  </TouchableOpacity>
);

function Nutrition() {
  const [kg, setKg] = useState('');
  const [cm, setCm] = useState('');
  const [age, setAge] = useState('');
  const [sex, setSex] = useState<'h' | 'm'>('h');
  const [act, setAct] = useState(1.55);
  const [goal, setGoal] = useState<'g' | 'm' | 'p'>('m');
  const K = n(kg), H = n(cm), A = n(age);
  const bmr = K > 0 && H > 0 && A > 0 ? 10 * K + 6.25 * H - 5 * A + (sex === 'h' ? 5 : -161) : 0;
  const tdee = bmr * act;
  const target = goal === 'g' ? tdee * 1.1 : goal === 'p' ? tdee * 0.85 : tdee;
  return (
    <Tool icon="nutrition" title="Proteína, agua y calorías" sub="Referencias generales para empezar">
      <View style={[s.row, { gap: 8 }]}>
        <Field label="Peso (kg)" value={kg} onChange={setKg} ph="70" />
        <Field label="Estatura (cm)" value={cm} onChange={setCm} ph="170" />
        <Field label="Edad" value={age} onChange={setAge} ph="25" />
      </View>
      <View style={[s.row, { gap: 6, marginTop: 10, flexWrap: 'wrap' }]}>
        <Pill on={sex === 'h'} label="Hombre" onPress={() => setSex('h')} />
        <Pill on={sex === 'm'} label="Mujer" onPress={() => setSex('m')} />
      </View>
      <Text style={[s.dim, { marginTop: 10, marginBottom: 6 }]}>Actividad</Text>
      <View style={[s.row, { gap: 6, flexWrap: 'wrap' }]}>
        <Pill on={act === 1.375} label="Ligera (1–3 días)" onPress={() => setAct(1.375)} />
        <Pill on={act === 1.55} label="Moderada (3–5)" onPress={() => setAct(1.55)} />
        <Pill on={act === 1.725} label="Alta (6–7)" onPress={() => setAct(1.725)} />
      </View>
      <Text style={[s.dim, { marginTop: 10, marginBottom: 6 }]}>Objetivo</Text>
      <View style={[s.row, { gap: 6 }]}>
        <Pill on={goal === 'g'} label="Ganar músculo" onPress={() => setGoal('g')} />
        <Pill on={goal === 'm'} label="Mantener" onPress={() => setGoal('m')} />
        <Pill on={goal === 'p'} label="Perder grasa" onPress={() => setGoal('p')} />
      </View>
      {K > 0 && (
        <Result
          big={`${Math.round(K * 1.6)} g de proteína`}
          small={`Agua: unos ${(K * 0.035).toFixed(1)} L al día como referencia.${bmr ? `\nCalorías para tu objetivo: ≈ ${Math.round(target / 10) * 10} kcal/día (mantenimiento ≈ ${Math.round(tdee / 10) * 10}). Es una estimación con la fórmula de Mifflin-St Jeor y puede variar un 10–15 %: ajústala según cómo cambie tu peso.` : '\nAñade estatura y edad para estimar calorías.'}`}
        />
      )}
    </Tool>
  );
}

function HeartRate() {
  const [age, setAge] = useState('');
  const A = n(age);
  const max = A > 0 ? Math.round(208 - 0.7 * A) : 0;
  const zones: [string, number, number, string][] = [
    ['Suave', 0.5, 0.6, 'calentar, recuperar'],
    ['Moderado', 0.6, 0.7, 'cardio base (puedes hablar)'],
    ['Intenso', 0.7, 0.85, 'te cuesta hablar'],
  ];
  return (
    <Tool icon="heart" title="Zonas de frecuencia cardíaca" sub="Para el cardio de la cinta, bici o elíptica">
      <Field label="Tu edad" value={age} onChange={setAge} ph="25" />
      {max > 0 && (
        <>
          <Result big={`${max} lat/min`} small="Frecuencia máxima estimada (fórmula de Tanaka: 208 − 0,7 × edad). Es un promedio: puede diferir 10 lat/min o más en cada persona." />
          {zones.map(([z, a, b, d]) => (
            <View key={z} style={[s.row, { paddingVertical: 8 }]}>
              <Text style={{ color: C.text, width: 92, fontWeight: '700' }}>{z}</Text>
              <Text style={{ color: C.accent, fontWeight: '800', width: 96 }}>{Math.round(max * a)}–{Math.round(max * b)}</Text>
              <Text style={{ color: C.dim, flex: 1, fontSize: 12 }}>{d}</Text>
            </View>
          ))}
        </>
      )}
    </Tool>
  );
}

function RirGuide() {
  const rows: [string, string, string][] = [
    ['0', 'Al límite', 'No podrías hacer ni una repetición más.'],
    ['1', 'Muy duro', 'Podrías hacer 1 más, pero con mucho esfuerzo.'],
    ['2', 'Duro', 'Te quedaban 2 repeticiones. Buen punto para progresar.'],
    ['3', 'Moderado', 'Te quedaban 3. Aún estimula, con poca fatiga.'],
    ['4+', 'Fácil', 'Te sobraba bastante: puedes subir el peso.'],
  ];
  return (
    <Tool icon="speedometer" title="Guía del RIR" sub="Repeticiones que te quedaban al terminar la serie">
      {rows.map(([r, t, d]) => (
        <View key={r} style={[s.row, { gap: 10, paddingVertical: 7, alignItems: 'flex-start' }]}>
          <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: C.card2, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: C.accent, fontWeight: '900', fontSize: 16 }}>{r}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: C.text, fontWeight: '800' }}>{t}</Text>
            <Text style={{ color: C.dim, lineHeight: 18 }}>{d}</Text>
          </View>
        </View>
      ))}
      <Text style={[s.dim, { marginTop: 6, fontSize: 12, lineHeight: 17 }]}>Para crecer, la mayoría de tus series deberían terminar entre RIR 1 y 3.</Text>
    </Tool>
  );
}

export default function ScienceTools() {
  return (
    <View style={{ paddingHorizontal: 16 }}>
      <OneRM />
      <Nutrition />
      <HeartRate />
      <RirGuide />
    </View>
  );
}

import React from 'react';
import { Text, View } from 'react-native';
import { C, s } from './theme';

const TERMS: [string, string][] = [
  ['Repetición (rep)', 'Un movimiento completo del ejercicio: bajar y subir el peso una vez.'],
  ['Serie', 'Un grupo de repeticiones seguidas, sin parar. Por ejemplo, 3 series de 10 reps.'],
  ['Descanso', 'El tiempo que esperas entre una serie y la siguiente.'],
  ['RIR', 'Repeticiones en reserva: cuántas repeticiones más habrías podido hacer al terminar la serie.'],
  ['1RM', 'El peso máximo que podrías levantar una sola vez con buena técnica.'],
  ['Hipertrofia', 'El crecimiento del músculo.'],
  ['Sobrecarga progresiva', 'Hacer un poco más con el tiempo (más peso, más repeticiones o mejor técnica) para que el cuerpo siga mejorando.'],
  ['Ejercicio compuesto', 'Mueve varias articulaciones y músculos a la vez, como la sentadilla o el press de banca.'],
  ['Ejercicio aislado', 'Trabaja sobre todo un solo músculo y una articulación, como el curl de bíceps.'],
  ['Tempo', 'La velocidad con la que subes y bajas el peso. Por ejemplo, bajar en 2 segundos y subir en 1.'],
  ['Volumen', 'Cuántas series haces por músculo a la semana.'],
  ['Fallo muscular', 'El punto en que no puedes hacer otra repetición con buena técnica.'],
  ['Descarga (deload)', 'Una semana más ligera (menos peso o menos series) para recuperarte.'],
  ['Calentamiento', 'Series suaves antes de las pesadas para preparar músculos y articulaciones.'],
  ['Agarre supino / prono / neutro', 'Supino: palmas hacia ti. Prono: palmas hacia fuera. Neutro: palmas enfrentadas.'],
];

export default function ScienceGlossary() {
  return (
    <View style={{ paddingHorizontal: 16 }}>
      {TERMS.map(([t, d]) => (
        <View key={t} style={[s.card, { paddingVertical: 12 }]}>
          <Text style={{ color: C.accent, fontWeight: '800', fontSize: 16 }}>{t}</Text>
          <Text style={{ color: C.text, lineHeight: 22, marginTop: 3 }}>{d}</Text>
        </View>
      ))}
    </View>
  );
}

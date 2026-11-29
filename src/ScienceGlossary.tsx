import React from 'react';
import { Text, View } from 'react-native';
import { C, s } from './theme';

const TERMS: [string, string][] = [
  ['Repetición (rep)', 'Un movimiento completo del ejercicio: bajar y subir el peso una vez.'],
  ['Serie', 'Un grupo de repeticiones seguidas, sin parar. Por ejemplo, 3 series de 10 reps.'],
  ['OBJ. (objetivo)', 'En la tabla de tu entreno, las repeticiones que te tocan en cada serie, por ejemplo 8-12.'],
  ['RIR', 'Repeticiones en reserva: cuántas repeticiones más habrías podido hacer al terminar la serie. RIR 2 = te quedaban 2.'],
  ['Descanso', 'El tiempo entre una serie y la siguiente. Forja lo mide y te avisa cuando termina.'],
  ['Calentamiento', 'Series suaves antes de las pesadas, para preparar músculos y articulaciones. No cuentan como series de trabajo.'],
  ['Ejercicio compuesto', 'Mueve varias articulaciones y músculos a la vez, como la sentadilla o el press de banca.'],
  ['Ejercicio aislado', 'Trabaja sobre todo un músculo y una articulación, como el curl de bíceps.'],
  ['1RM', 'El peso máximo que podrías levantar una sola vez con buena técnica. Forja lo estima, no te pide que lo pruebes.'],
  ['Peso total movido', 'La suma de peso × repeticiones de todas tus series. Sirve para comparar un mes con otro.'],
  ['Volumen', 'Cuántas series haces por músculo a la semana.'],
  ['Hipertrofia', 'El crecimiento del músculo.'],
  ['Sobrecarga progresiva', 'Hacer un poco más con el tiempo (más peso, más repeticiones o mejor técnica) para que el cuerpo siga mejorando.'],
  ['Tempo', 'La velocidad con la que subes y bajas el peso. Por ejemplo, bajar en 2 segundos y subir en 1.'],
  ['Descarga', 'Una semana más ligera (menos peso o menos series) para recuperarte.'],
  ['Pin', 'La clavija que metes en la pila de pesas de una máquina para elegir cuánto peso levantar.'],
  ['Pila de pesas', 'Las placas apiladas de una máquina. El pin elige cuántas se levantan.'],
  ['Polea', 'Una rueda por la que pasa un cable. Permite tirar o empujar en distintas direcciones.'],
  ['Agarre', 'Cómo sujetas la barra o el mango: supino (palmas hacia ti), prono (palmas hacia fuera) o neutro (palmas enfrentadas).'],
  ['Seguros / topes', 'Piezas que sujetan la barra si no puedes subirla, para que no te caiga encima.'],
  ['Plan B', 'Lo que haces si no puedes seguir tu plan, por ejemplo una versión corta del entreno.'],
  ['Modo Principiante / Experto', 'Principiante muestra todas las guías paso a paso. Experto las muestra resumidas para ir más rápido.'],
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

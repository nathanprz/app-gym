import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { C, s } from './theme';

type Item = { title: string; body: string; ref: string; verified?: boolean };

const ITEMS: Item[] = [
  {
    title: 'Más series semanales = más músculo (con límite)',
    body: 'Hay una relación dosis-respuesta: más series por semana y músculo se asocian con más hipertrofia, con rendimientos decrecientes. La app apunta a ~10–16 series semanales por músculo grande.',
    ref: 'Schoenfeld, Ogborn & Krieger (2017). Dose-response relationship between weekly resistance training volume and increases in muscle mass. J Sports Sci.',
    verified: true,
  },
  {
    title: 'La frecuencia importa menos que el volumen total',
    body: 'Entrenar un músculo 2 veces por semana parece mejor que 1, pero al igualar el volumen total la diferencia es pequeña. Por eso la app reparte las series en 2+ sesiones sin obsesionarse con la frecuencia.',
    ref: 'Schoenfeld, Ogborn & Krieger (2016), Sports Med; Schoenfeld, Grgic & Krieger (2019), J Sports Sci.',
    verified: true,
  },
  {
    title: 'La supervisión ayuda, sobre todo a la fuerza',
    body: 'En un metaanálisis exploratorio, entrenar con supervisión dio una ventaja pequeña a moderada en fuerza y casi nula en composición corporal. Las guías técnicas, avisos y progresión automática de la app intentan sustituir parte de esa guía.',
    ref: 'Fisher et al. (2022). The Role of Supervision in Resistance Training: an exploratory systematic review and meta-analysis. Int J Strength Cond.',
    verified: true,
  },
  {
    title: 'Cerca del fallo, no necesariamente hasta el fallo',
    body: 'Entrenar hasta el fallo muscular no demostró ser superior para la hipertrofia frente a parar con algo de reserva (el efecto fue trivial y la relación parece no lineal). Por eso la app te pide registrar el RIR y apunta a dejar 1–3 repeticiones en reserva: buen estímulo con menos fatiga.',
    ref: 'Refalo et al. (2023). Influence of resistance training proximity-to-failure on skeletal muscle hypertrophy. Sports Med.',
    verified: true,
  },
  {
    title: 'Ajustar la carga por sensaciones (RIR) funciona',
    body: 'Prescribir la carga por esfuerzo (RIR/RPE) o por velocidad dio ganancias de fuerza similares a usar porcentajes fijos, y algún estudio pequeño sugiere una ligera ventaja. La app usa tu RIR para proponerte subir o bajar peso.',
    ref: 'Hickmott et al. (2022), Sports Med Open (metaanálisis de autorregulación); Helms et al. (2018), Front Physiol (estudio pequeño, ~21 personas).',
    verified: true,
  },
  {
    title: 'Planificar cuándo y dónde entrenas',
    body: 'Los planes concretos de acción («el martes a las 18:00 en el gym») y los planes B («si pasa X, hago Y») mejoran la práctica de actividad física, sobre todo cuando se refuerzan. Para eso está «Planificar mi semana».',
    ref: 'Metaanálisis de ensayos aleatorizados sobre intenciones de implementación y actividad física en adultos (2018); metaanálisis de 92 estudios sobre la brecha intención-conducta (2025). Efectos pequeños a moderados.',
    verified: true,
  },
  {
    title: 'Fijarte metas y medir tu progreso',
    body: 'En revisiones de intervenciones de actividad física y alimentación, fijar metas de conducta y automonitorizarse se asocian a mejores resultados, sobre todo combinados con retroalimentación. Por eso la app muestra tu meta semanal, tus récords y el resumen al terminar cada entreno.',
    ref: 'Michie et al. (2009), Health Psychol; Samdal et al. (2017), Int J Behav Nutr Phys Act (adultos con sobrepeso; el efecto en gente sana puede diferir).',
    verified: true,
  },
  {
    title: 'No todos responden igual',
    body: 'Con el mismo programa, la respuesta individual varía enormemente (cambios de fuerza o tamaño muscular van de casi nulos a muy grandes). Parte de esa diferencia es medición y azar, pero también real. Por eso la app te compara contigo mismo, no con otros.',
    ref: 'Hubal et al. (2005), Med Sci Sports Exerc; Ahtiainen et al. (2016), Age; Spitz/otros análisis de respondedores. Interpretar con cautela.',
    verified: true,
  },
  {
    title: 'Sueño',
    body: 'Dormir poco perjudica la fuerza máxima, sobre todo en ejercicios compuestos con varias noches de restricción. No encontré una revisión que mida el efecto del sueño en la hipertrofia directamente, así que la app lo trata como apoyo al rendimiento y no promete más.',
    ref: 'Knowles et al. (2018). Inadequate sleep and muscle strength: implications for resistance training. J Sci Med Sport.',
    verified: true,
  },
  {
    title: 'Rango completo de movimiento',
    body: 'Entrenar con rango completo, y sobre todo con el músculo estirado, tiende a dar igual o más hipertrofia que rangos parciales. Por eso las fichas insisten en el recorrido completo y el control.',
    ref: 'Wolf et al. (2023), Sports Med (meta-análisis sobre rango de movimiento). (Revisa los detalles en PubMed.)',
  },
  {
    title: 'Descansos de 2–3 minutos en ejercicios compuestos',
    body: 'Descansar más entre series pesadas suele permitir más repeticiones de calidad. El temporizador de la app propone el descanso según el tipo de ejercicio.',
    ref: 'Schoenfeld et al. (2016), J Strength Cond Res (descansos cortos vs largos). (Revisa los detalles en PubMed.)',
  },
  {
    title: 'Proteína',
    body: 'Alrededor de 1,6 g por kg de peso al día es el punto a partir del cual comer más proteína no aportó más masa magra en estudios agrupados. La app calcula tu objetivo con tu peso.',
    ref: 'Morton et al. (2018). Br J Sports Med. Punto de quiebre de ~1,62 g/kg/día en 49 estudios (1863 personas). Es una estimación poblacional, no un requisito individual.',
    verified: true,
  },
];

export default function ScienceScreen() {
  return (
    <ScrollView style={s.screen} contentContainerStyle={s.pad}>
      <Text style={s.h1}>Ciencia detrás de la app</Text>

      <View style={[s.card, { borderColor: C.accent }]}>
        <Text style={[s.h2, { color: C.accent, marginBottom: 6 }]}>Sobre las promesas de resultados</Text>
        <Text style={[s.text, { lineHeight: 21 }]}>
          Ninguna app puede garantizar un porcentaje fijo de mejora: depende de tu genética, descanso, alimentación, constancia y punto de partida. Lo que sí hace la app es aplicar los principios con mejor respaldo (volumen suficiente, progresión, buena técnica, recuperación) y medir tu progreso real para que puedas ver tu propia mejora.
        </Text>
      </View>

      {ITEMS.map((it) => (
        <View key={it.title} style={s.card}>
          <Text style={[s.h2, { marginBottom: 6 }]}>{it.title}</Text>
          <Text style={[s.text, { lineHeight: 21 }]}>{it.body}</Text>
          <Text style={[s.dim, { marginTop: 8, lineHeight: 18 }]}>{it.ref}</Text>
        </View>
      ))}

      <Text style={[s.dim, { lineHeight: 18, marginTop: 4 }]}>
        Esta información es educativa y no sustituye el consejo de un profesional sanitario o de un entrenador.
      </Text>
    </ScrollView>
  );
}

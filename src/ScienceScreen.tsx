import React, { useRef, useState } from 'react';
import { FlatList, NativeScrollEvent, NativeSyntheticEvent, ScrollView, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C, s } from './theme';

type Card = { icon: string; color: string; stat: string; statLabel: string; title: string; body: string; ref: string; verified?: boolean; note?: string };

const CARDS: Card[] = [
  {
    icon: 'alert-circle', color: '#F2C94C', stat: '0 %', statLabel: 'garantías, 100 % honestidad',
    title: 'Sobre las promesas de resultados',
    body: 'Ninguna app puede asegurar un porcentaje fijo de mejora: depende de tu genética, descanso, comida, constancia y punto de partida. Lo que sí hace Forja es aplicar lo que mejor respaldo tiene y medir tu progreso real.',
    ref: 'Desliza para ver cada principio y su fuente. Las marcadas «verificada» las comprobé en la literatura.',
  },
  {
    icon: 'layers', color: '#B6F23C', stat: '10–20', statLabel: 'series por músculo cada semana',
    title: 'Más series = más músculo (con límite)',
    body: 'Hay una relación dosis-respuesta: más series semanales se asocian a más hipertrofia, con rendimientos decrecientes. Forja apunta a ~10–16 series por músculo grande.',
    ref: 'Schoenfeld, Ogborn & Krieger (2017). Dose-response relationship between weekly resistance training volume and increases in muscle mass. J Sports Sci.', verified: true,
  },
  {
    icon: 'repeat', color: '#6FCF97', stat: '2×', statLabel: 'veces por semana por músculo',
    title: 'La frecuencia importa menos que el volumen',
    body: 'Entrenar un músculo 2 veces por semana parece mejor que 1, pero al igualar el volumen total la diferencia es pequeña. Por eso repartimos tus series en 2 o más sesiones sin obsesionarnos.',
    ref: 'Schoenfeld, Ogborn & Krieger (2016), Sports Med; Schoenfeld, Grgic & Krieger (2019), J Sports Sci.', verified: true,
  },
  {
    icon: 'speedometer', color: '#56CCF2', stat: '1–3', statLabel: 'repeticiones en reserva (RIR)',
    title: 'Cerca del fallo, no hasta el fallo',
    body: 'Llegar al fallo muscular no demostró ser superior para la hipertrofia (efecto trivial). Dejar 1–3 repeticiones en reserva da buen estímulo con menos fatiga. Por eso registras el RIR.',
    ref: 'Refalo et al. (2023). Influence of resistance training proximity-to-failure on skeletal muscle hypertrophy. Sports Med.', verified: true,
  },
  {
    icon: 'swap-vertical', color: '#BB6BD9', stat: '≈ igual', statLabel: 'RIR/RPE vs porcentajes fijos',
    title: 'Ajustar la carga por sensaciones funciona',
    body: 'Prescribir la carga por esfuerzo (RIR/RPE) o por velocidad dio ganancias de fuerza similares a los porcentajes fijos. Forja usa tu RIR para sugerirte subir o bajar peso.',
    ref: 'Hickmott et al. (2022), Sports Med Open (metaanálisis); Helms et al. (2018), Front Physiol (estudio pequeño, ~21 personas).', verified: true,
  },
  {
    icon: 'people', color: '#F2994A', stat: 'Pequeña', statLabel: 'ventaja de ser supervisado',
    title: 'La supervisión ayuda, sobre todo a la fuerza',
    body: 'Entrenar supervisado dio una ventaja de pequeña a moderada en fuerza y casi nula en composición corporal. Las guías, avisos y progresión automática de Forja intentan sustituir parte de esa guía.',
    ref: 'Fisher et al. (2022). The Role of Supervision in Resistance Training: an exploratory systematic review and meta-analysis. Int J Strength Cond.', verified: true,
  },
  {
    icon: 'calendar', color: '#2D9CDB', stat: 'Plan B', statLabel: 'cuándo, dónde y qué si falla',
    title: 'Planifica tu entreno',
    body: 'Los planes concretos («el martes a las 18:00 en el gym») y los planes B («si pasa X, hago Y») mejoran la práctica de actividad física. Para eso está «Planificar mi semana».',
    ref: 'Metaanálisis de ensayos aleatorizados sobre intenciones de implementación y actividad física en adultos (2018); metaanálisis de 92 estudios sobre la brecha intención-conducta (2025). Efectos pequeños a moderados.', verified: true,
  },
  {
    icon: 'flag', color: '#EB5757', stat: 'Meta + registro', statLabel: 'la combinación que más ayuda',
    title: 'Fíjate metas y mide tu progreso',
    body: 'Fijar metas de conducta y automonitorizarse se asocian a mejores resultados, sobre todo con retroalimentación. Por eso ves tu meta semanal, tus récords y un resumen al terminar.',
    ref: 'Michie et al. (2009), Health Psychol; Samdal et al. (2017), Int J Behav Nutr Phys Act (en adultos con sobrepeso; en gente sana puede variar).', verified: true,
  },
  {
    icon: 'analytics', color: '#27AE60', stat: 'Muy distinta', statLabel: 'respuesta entre personas',
    title: 'No todos responden igual',
    body: 'Con el mismo programa, la respuesta varía enormemente: de casi nula a muy grande. Parte es medición y azar, pero también real. Por eso Forja te compara contigo mismo, no con otros.',
    ref: 'Hubal et al. (2005), Med Sci Sports Exerc; Ahtiainen et al. (2016), Age. Interpretar con cautela.', verified: true,
  },
  {
    icon: 'moon', color: '#9B8CFF', stat: '7 h+', statLabel: 'de sueño para adultos',
    title: 'Dormir poco baja tu fuerza',
    body: 'Dormir poco perjudica la fuerza máxima, sobre todo en ejercicios compuestos tras varias noches. No encontré una revisión que mida el efecto en hipertrofia, así que no prometemos más.',
    ref: 'Knowles et al. (2018). Inadequate sleep and muscle strength: implications for resistance training. J Sci Med Sport.', verified: true,
  },
  {
    icon: 'nutrition', color: '#E67E22', stat: '1,6 g/kg', statLabel: 'de proteína al día',
    title: 'Proteína: hasta ahí llega el beneficio',
    body: 'Alrededor de 1,6 g por kg de peso es el punto a partir del cual comer más proteína no aportó más masa magra en estudios agrupados. Forja calcula tu objetivo con tu peso.',
    ref: 'Morton et al. (2018). Br J Sports Med. Punto de quiebre ~1,62 g/kg/día en 49 estudios (1863 personas). Estimación poblacional, no un requisito individual.', verified: true,
  },
  {
    icon: 'resize', color: '#00B8A9', stat: 'Rango completo', statLabel: 'con control en cada repetición',
    title: 'Recorrido completo',
    body: 'Entrenar con rango completo, sobre todo con el músculo estirado, tiende a dar igual o más hipertrofia que los rangos parciales. Por eso las fichas insisten en el recorrido y el control.',
    ref: 'Wolf et al. (2023), Sports Med (metaanálisis). Revisa los detalles en PubMed antes de citarlo.', verified: false,
  },
  {
    icon: 'timer', color: '#F2C94C', stat: '2–3 min', statLabel: 'entre series de ejercicios pesados',
    title: 'Descansa lo suficiente',
    body: 'Descansar más entre series pesadas suele permitir más repeticiones de calidad. El temporizador de Forja propone el descanso según el tipo de ejercicio.',
    ref: 'Schoenfeld et al. (2016), J Strength Cond Res. Revisa los detalles en PubMed antes de citarlo.', verified: false,
  },
];

export default function ScienceScreen() {
  const { width } = useWindowDimensions();
  const cardW = width - 32;
  const [idx, setIdx] = useState(0);
  const [showRef, setShowRef] = useState<number | null>(null);
  const ref = useRef<FlatList<Card>>(null);

  const onEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setIdx(Math.round(e.nativeEvent.contentOffset.x / (cardW + 12)));
    setShowRef(null);
  };

  return (
    <ScrollView style={s.screen} contentContainerStyle={{ paddingBottom: 30 }}>
      <View style={{ paddingHorizontal: 16, paddingTop: 4 }}>
        <Text style={s.h1}>Ciencia</Text>
        <Text style={[s.dim, { marginTop: -6, marginBottom: 10 }]}>Desliza para ver cada idea ›</Text>
      </View>
      <FlatList
        ref={ref}
        data={CARDS}
        horizontal
        pagingEnabled={false}
        snapToInterval={cardW + 12}
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
        keyExtractor={(c) => c.title}
        onMomentumScrollEnd={onEnd}
        renderItem={({ item, index }) => (
          <View style={{ width: cardW, borderRadius: 24, padding: 20, backgroundColor: C.card, borderWidth: 1, borderColor: item.color + '55', justifyContent: 'space-between' }}>
            <View>
              <View style={[s.row, { justifyContent: 'space-between' }]}>
                <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: item.color + '26', alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name={item.icon as keyof typeof Ionicons.glyphMap} size={28} color={item.color} />
                </View>
                <Text style={s.dim}>{index + 1} / {CARDS.length}</Text>
              </View>

              <Text style={{ color: item.color, fontSize: 40, fontWeight: '900', marginTop: 22, letterSpacing: -0.5 }}>{item.stat}</Text>
              <Text style={{ color: C.dim, fontSize: 13, fontWeight: '600', marginTop: 2 }}>{item.statLabel.toUpperCase()}</Text>

              <Text style={{ color: C.text, fontSize: 22, fontWeight: '800', marginTop: 22, lineHeight: 28 }}>{item.title}</Text>
              <Text style={{ color: C.text, opacity: 0.85, fontSize: 15.5, lineHeight: 23, marginTop: 10 }}>{item.body}</Text>
            </View>

            <View style={{ marginTop: 16 }}>
              {showRef === index && (
                <View style={{ backgroundColor: C.card2, borderRadius: 12, padding: 12, marginBottom: 10 }}>
                  <Text style={{ color: C.dim, fontSize: 12.5, lineHeight: 18 }}>{item.ref}</Text>
                </View>
              )}
              <TouchableOpacity onPress={() => setShowRef(showRef === index ? null : index)} style={[s.row, { gap: 6 }]}>
                <Ionicons name={item.verified ? 'shield-checkmark' : 'book'} size={16} color={item.verified ? C.accent : C.dim} />
                <Text style={{ color: item.verified ? C.accent : C.dim, fontWeight: '700', fontSize: 13 }}>
                  {showRef === index ? 'Ocultar fuente' : item.verified ? 'Ver fuente · verificada' : 'Ver fuente'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        style={{ flexGrow: 0 }}
      />
      <View style={[s.row, { justifyContent: 'center', gap: 6, marginTop: 14 }]}>
        {CARDS.map((_, i) => (
          <TouchableOpacity key={i} onPress={() => ref.current?.scrollToIndex({ index: i, animated: true })} hitSlop={6}>
            <View style={{ width: i === idx ? 22 : 7, height: 7, borderRadius: 4, backgroundColor: i === idx ? C.accent : C.border }} />
          </TouchableOpacity>
        ))}
      </View>
      <Text style={[s.dim, { textAlign: 'center', marginTop: 12, paddingHorizontal: 24, lineHeight: 17, fontSize: 12 }]}>
        Información educativa; no sustituye el consejo de un profesional sanitario o de un entrenador.
      </Text>
    </ScrollView>
  );
}

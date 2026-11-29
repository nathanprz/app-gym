import React, { useRef, useState } from 'react';
import { FlatList, NativeScrollEvent, NativeSyntheticEvent, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C, s } from './theme';

type Card = { icon: string; color: string; stat: string; statLabel: string; title: string; body: string; ref: string; verified?: boolean; note?: string };

const CARDS: Card[] = [
  { icon: 'trending-up', color: '#B6F23C', stat: '+2,5 kg', statLabel: 'cuando llegues al tope de repeticiones',
    title: 'Sube el peso poco a poco',
    body: 'Cuando hagas todas las series con el máximo de repeticiones de tu rango, sube un poquito el peso. Los aumentos pequeños y constantes son los que funcionan.',
    ref: 'Principio de sobrecarga progresiva (consenso general del entrenamiento de fuerza).' },
  { icon: 'speedometer', color: '#56CCF2', stat: '1–3', statLabel: 'repeticiones que te sobran al terminar',
    title: 'No hace falta llegar al límite',
    body: 'Termina cada serie sabiendo que podías hacer 1 a 3 repeticiones más. Estimula igual y te cansas menos. Anótalo en la casilla RIR.',
    ref: 'Refalo et al. (2023). Influence of resistance training proximity-to-failure on skeletal muscle hypertrophy. Sports Med.', verified: true },
  { icon: 'layers', color: '#6FCF97', stat: '10–20', statLabel: 'series por músculo a la semana',
    title: 'Haz suficientes series',
    body: 'Para crecer, la mayoría de los músculos necesitan entre 10 y 20 series a la semana. Menos suele ser poco y mucho más da cada vez menos beneficio.',
    ref: 'Schoenfeld, Ogborn & Krieger (2017). Dose-response relationship between weekly resistance training volume and increases in muscle mass. J Sports Sci.', verified: true },
  { icon: 'repeat', color: '#F2994A', stat: '2×', statLabel: 'veces por semana cada músculo',
    title: 'Entrena cada músculo dos veces',
    body: 'Repartir tus series en dos sesiones a la semana suele dar mejor resultado que hacerlo todo en un solo día.',
    ref: 'Schoenfeld, Ogborn & Krieger (2016), Sports Med; Schoenfeld, Grgic & Krieger (2019), J Sports Sci.', verified: true },
  { icon: 'timer', color: '#F2C94C', stat: '2–3 min', statLabel: 'de descanso en ejercicios pesados',
    title: 'Descansa lo suficiente',
    body: 'Entre series de ejercicios pesados (sentadilla, press, peso muerto) descansa 2 a 3 minutos. En los aislados basta con 1 a 2. Forja te avisa cuando termina.',
    ref: 'Schoenfeld et al. (2016), J Strength Cond Res. Revisa los detalles en PubMed antes de citarlo.' },
  { icon: 'moon', color: '#9B8CFF', stat: '7 h+', statLabel: 'de sueño cada noche',
    title: 'Duerme bien',
    body: 'Dormir poco baja tu fuerza, sobre todo en los ejercicios pesados. Si dormiste mal, no pasa nada: baja un poco el peso y escucha cómo te sientes.',
    ref: 'Knowles et al. (2018). Inadequate sleep and muscle strength: implications for resistance training. J Sci Med Sport.', verified: true },
  { icon: 'nutrition', color: '#E67E22', stat: '1,6 g/kg', statLabel: 'de proteína al día',
    title: 'Come proteína durante el día',
    body: 'Lo que cuenta es el total del día, no una hora exacta. Reparte tu proteína en tus comidas: carne, huevo, lácteos, legumbres o lo que prefieras.',
    ref: 'Morton et al. (2018). Br J Sports Med. Punto de quiebre ~1,62 g/kg/día en 49 estudios (1863 personas). Estimación poblacional, no un requisito individual.', verified: true },
  { icon: 'resize', color: '#00B8A9', stat: 'Completo', statLabel: 'recorrido en cada repetición',
    title: 'Mueve el peso por todo el recorrido',
    body: 'Baja y sube todo lo que tu cuerpo permita, con control. Un recorrido completo suele dar igual o mejores resultados que medias repeticiones.',
    ref: 'Wolf et al. (2023), Sports Med (metaanálisis). Revisa los detalles en PubMed antes de citarlo.' },
  { icon: 'shield-checkmark', color: '#27AE60', stat: 'Técnica', statLabel: 'primero, luego el peso',
    title: 'Primero la técnica',
    body: 'Si no controlas el movimiento, baja el peso. Si el dolor está en una articulación (no en el músculo), para. Un peso menor bien hecho rinde más.',
    ref: 'Consenso general en la guía de entrenamiento de fuerza.' },
  { icon: 'flame', color: '#EB5757', stat: '2–3', statLabel: 'series suaves antes de lo pesado',
    title: 'Calienta antes de lo pesado',
    body: 'Antes de un ejercicio pesado haz 2 o 3 series suaves del mismo movimiento. Prepara músculos y articulaciones. No cuentan como series de trabajo.',
    ref: 'Consenso general en la guía de entrenamiento de fuerza.' },
  { icon: 'create', color: '#2D9CDB', stat: 'Anota', statLabel: 'peso, repeticiones y cómo te sentiste',
    title: 'Lo que se anota, mejora',
    body: 'Registrar tus entrenos te muestra si de verdad progresas y qué te conviene cambiar. Forja guarda todo en tu celular.',
    ref: 'Michie et al. (2009), Health Psychol; Samdal et al. (2017), Int J Behav Nutr Phys Act (en adultos con sobrepeso; en gente sana puede variar).', verified: true },
  { icon: 'calendar', color: '#BB6BD9', stat: 'Plan B', statLabel: 'cuándo, dónde y qué si falla',
    title: 'Decide cuándo vas a entrenar',
    body: 'Elige tus días y tu hora, y piensa un plan B («si salgo tarde, hago la versión corta»). Los planes concretos ayudan a cumplir.',
    ref: 'Metaanálisis de ensayos aleatorizados sobre intenciones de implementación y actividad física en adultos (2018); metaanálisis de 92 estudios sobre la brecha intención-conducta (2025). Efectos pequeños a moderados.', verified: true },
  { icon: 'people', color: '#F2994A', stat: 'Pide ayuda', statLabel: 'si dudas de tu técnica',
    title: 'Que alguien revise tu técnica',
    body: 'Si puedes, pide a un entrenador que mire un par de ejercicios. Entrenar con supervisión ayuda, sobre todo a ganar fuerza.',
    ref: 'Fisher et al. (2022). The Role of Supervision in Resistance Training: an exploratory systematic review and meta-analysis. Int J Strength Cond.', verified: true },
  { icon: 'analytics', color: '#27AE60', stat: 'Tú vs. tú', statLabel: 'compárate con tu punto de partida',
    title: 'No te compares con otros',
    body: 'Cada persona responde distinto al mismo entrenamiento. Lo importante es cómo vas tú respecto a ti hace un mes.',
    ref: 'Hubal et al. (2005), Med Sci Sports Exerc; Ahtiainen et al. (2016), Age. Interpretar con cautela.', verified: true },
  { icon: 'leaf', color: '#56CCF2', stat: 'Respira', statLabel: 'suelta el aire al esforzarte',
    title: 'No aguantes la respiración',
    body: 'Suelta el aire cuando haces la parte difícil del movimiento y toma aire cuando vuelves. Respirar bien te da más control.',
    ref: 'Consenso general en la guía de entrenamiento de fuerza.' },
];

export default function ScienceCards() {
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
    <View>
      <Text style={[s.dim, { paddingHorizontal: 16, marginBottom: 10 }]}>Desliza para ver más tips ›</Text>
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
                  {showRef === index ? 'Ocultar' : item.verified ? 'Por qué funciona · fuente verificada' : 'Por qué funciona'}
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
    </View>
  );
}

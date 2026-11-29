import React, { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C, s } from './theme';

type Myth = { myth: string; truth: string; ref: string; verified?: boolean };
const MYTHS: Myth[] = [
  { myth: 'Si no te duelen las agujetas, el entreno no sirvió.', truth: 'Las agujetas no son un buen medidor de progreso. Puedes crecer sin ellas y tenerlas sin progresar. Mide tu progreso con tus pesos y repeticiones.', ref: 'Consenso general en la literatura de entrenamiento. Revisa la fuente antes de citarlo.' },
  { myth: 'Tienes que llegar siempre al fallo muscular.', truth: 'Llegar al fallo no demostró ser superior para crecer. Dejar 1–3 repeticiones en reserva da un estímulo parecido con menos fatiga.', ref: 'Refalo et al. (2023), Sports Med.', verified: true },
  { myth: 'Las pesas ligeras «tonifican» y las pesadas «abultan».', truth: 'Con series llevadas cerca del fallo, cargas ligeras y pesadas pueden producir un crecimiento muscular similar. Las pesadas favorecen más la fuerza máxima.', ref: 'Schoenfeld et al. (2017), J Strength Cond Res. Revisa los detalles en PubMed.' },
  { myth: 'Debes tomar proteína en los 30 minutos después de entrenar.', truth: 'Lo que más cuenta es el total del día: unos 1,6 g por kg de peso. Esa «ventana» es mucho más amplia de lo que se decía.', ref: 'Morton et al. (2018), Br J Sports Med (el total diario).', verified: true },
  { myth: 'Hacer abdominales quema la grasa de la barriga.', truth: 'No se puede elegir de dónde se pierde grasa. Los abdominales fortalecen el músculo; la grasa baja con el balance general de energía.', ref: 'Estudios sobre reducción localizada de grasa. Revisa los detalles en PubMed.' },
  { myth: 'Un músculo solo se entrena una vez por semana para que descanse.', truth: 'Entrenarlo 2 veces por semana suele dar mejor resultado que 1. Lo importante es repartir bien el volumen semanal.', ref: 'Schoenfeld, Ogborn & Krieger (2016), Sports Med.', verified: true },
  { myth: 'Cuantas más series, siempre mejor.', truth: 'Más volumen ayuda hasta cierto punto; después los beneficios son cada vez menores y crece la fatiga. Un rango de 10–20 series por músculo a la semana es una buena guía.', ref: 'Schoenfeld, Ogborn & Krieger (2017), J Sports Sci.', verified: true },
  { myth: 'Las mujeres se ponen demasiado musculosas con las pesas.', truth: 'Ganar mucho músculo lleva años de entrenamiento y comida específica. Para la mayoría, las pesas dan fuerza, salud ósea y una figura más firme.', ref: 'Consenso general. Revisa la fuente antes de citarlo.' },
];

export default function ScienceMyths() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <View style={{ paddingHorizontal: 16 }}>
      <Text style={[s.dim, { marginBottom: 10 }]}>Toca una tarjeta para ver la realidad.</Text>
      {MYTHS.map((m, i) => {
        const on = open === i;
        return (
          <TouchableOpacity key={i} activeOpacity={0.85} onPress={() => setOpen(on ? null : i)} style={[s.card, { borderColor: on ? C.accent : C.border }]}>
            <View style={[s.row, { gap: 8, marginBottom: 6 }]}>
              <Ionicons name={on ? 'checkmark-circle' : 'help-circle'} size={18} color={on ? C.accent : '#F2C94C'} />
              <Text style={{ color: on ? C.accent : '#F2C94C', fontWeight: '900', fontSize: 12, letterSpacing: 0.6 }}>{on ? 'REALIDAD' : 'MITO O VERDAD'}</Text>
            </View>
            <Text style={{ color: C.text, fontSize: 17, fontWeight: '800', lineHeight: 24 }}>{m.myth}</Text>
            {on && (
              <View style={{ marginTop: 10 }}>
                <Text style={{ color: C.text, fontSize: 15.5, lineHeight: 23 }}>{m.truth}</Text>
                <View style={[s.row, { gap: 6, marginTop: 10, alignItems: 'flex-start' }]}>
                  <Ionicons name={m.verified ? 'shield-checkmark' : 'book'} size={14} color={m.verified ? C.accent : C.dim} />
                  <Text style={{ color: m.verified ? C.accent : C.dim, fontSize: 12, flex: 1, lineHeight: 17 }}>{m.verified ? 'Fuente verificada: ' : 'Fuente: '}{m.ref}</Text>
                </View>
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

import React, { useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Figure, { muscleGroups } from './Figure';
import VideoClip from './VideoClip';
import { equipName } from './equipment';
import { setupLines } from './machines';
import { Exercise, GROUP_NAMES } from './exTypes';
import { BREATH, SIMPLE } from './simple';
import { videoFor } from './videos';
import { C, s } from './theme';

function Section({ title, items, color, bullet = true, collapsible = false }: { title: string; items: string[]; color?: string; bullet?: boolean; collapsible?: boolean }) {
  const [open, setOpen] = useState(!collapsible);
  if (!items.length) return null;
  return (
    <View style={[s.card, { marginBottom: 10 }]}>
      <TouchableOpacity disabled={!collapsible} onPress={() => setOpen((v) => !v)} style={[s.row, { justifyContent: 'space-between' }]}>
        <Text style={[s.h2, { color: color ?? C.text }]}>{title}</Text>
        {collapsible && <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={C.dim} />}
      </TouchableOpacity>
      {open &&
        items.map((t, i) => (
          <Text key={i} style={[s.text, { marginTop: i === 0 ? 8 : 0, marginBottom: 5, lineHeight: 21 }]}>
            {bullet ? '• ' : ''}
            {t}
          </Text>
        ))}
    </View>
  );
}

function Step({ n, icon, title, text }: { n: number; icon: string; title: string; text: string }) {
  return (
    <View style={[s.row, { alignItems: 'flex-start', gap: 12, marginBottom: 12 }]}>
      <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: C.accentText, fontWeight: '900', fontSize: 16 }}>{n}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <View style={[s.row, { gap: 6 }]}>
          <Ionicons name={icon as keyof typeof Ionicons.glyphMap} size={16} color={C.accent} />
          <Text style={{ color: C.accent, fontWeight: '800', fontSize: 12, letterSpacing: 0.5 }}>{title.toUpperCase()}</Text>
        </View>
        <Text style={{ color: C.text, fontSize: 16.5, lineHeight: 24, marginTop: 2, fontWeight: '600' }}>{text}</Text>
      </View>
    </View>
  );
}

export default function ExerciseDetail({ ex, onClose, expert = false }: { ex: Exercise; onClose: () => void; expert?: boolean }) {
  const [slow, setSlow] = useState(false);
  const [playing, setPlaying] = useState(true);
  const { width } = useWindowDimensions();
  const fig = Math.min(width - 32, 380);
  const simple = ex.pat ? SIMPLE[ex.pat] : undefined;
  const video = videoFor(ex.id);

  return (
    <View style={s.screen}>
      <View style={[s.row, { padding: 12, justifyContent: 'space-between' }]}>
        <TouchableOpacity onPress={onClose} style={[s.btnGhost, s.row, { gap: 4 }]}>
          <Ionicons name="chevron-back" size={16} color={C.text} />
          <Text style={s.btnGhostText}>Volver</Text>
        </TouchableOpacity>
        <Text style={[s.dim, { textTransform: 'uppercase' }]}>{GROUP_NAMES[ex.group]} · {ex.compound ? 'compuesto' : 'aislado'}</Text>
      </View>
      <ScrollView contentContainerStyle={s.pad}>
        <Text style={s.h1}>{ex.name}</Text>

        <View style={{ alignItems: 'center', marginBottom: 8 }}>
          {video ? (
            <VideoClip source={video} size={fig} />
          ) : (
            <>
              <Figure anim={ex.anim} groups={muscleGroups(ex)} size={fig} playing={playing} periodMs={slow ? 7000 : 4000} arrows label={ex.primary[0]} captions={simple ? { ab: simple.ab, ba: simple.ba } : undefined} />
              <View style={[s.row, { gap: 8, marginTop: 10 }]}>
                <TouchableOpacity style={[s.btnGhost, s.row, { gap: 6 }]} onPress={() => setPlaying((p) => !p)}>
                  <Ionicons name={playing ? 'pause' : 'play'} size={16} color={C.text} />
                  <Text style={s.btnGhostText}>{playing ? 'Pausar' : 'Reproducir'}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[s.btnGhost, slow && { backgroundColor: C.accent }]} onPress={() => setSlow((v) => !v)}>
                  <Text style={[s.btnGhostText, slow && { color: C.accentText }]}>Más lento</Text>
                </TouchableOpacity>
              </View>
            </>
          )}
          <Text style={[s.dim, { marginTop: 8, textAlign: 'center', lineHeight: 17, fontSize: 12, paddingHorizontal: 6 }]}>
            La flecha verde muestra hacia dónde se mueve. Lo rojo es el músculo que trabaja. Tempo: {ex.tempo}.
          </Text>
        </View>

        {simple && !expert && (
          <View style={[s.card, { borderColor: C.accent }]}>
            <Text style={[s.h2, { marginBottom: 12 }]}>En 3 pasos</Text>
            <Step n={1} icon="body" title="Colócate así" text={simple.pos} />
            <Step n={2} icon="arrow-forward-circle" title="Primer movimiento" text={simple.ab} />
            <Step n={3} icon="refresh-circle" title="Segundo movimiento" text={simple.ba} />
            <View style={[s.row, { gap: 8, alignItems: 'flex-start', backgroundColor: C.card2, borderRadius: 10, padding: 10 }]}>
              <Ionicons name="leaf-outline" size={18} color={C.accent} />
              <Text style={{ color: C.text, flex: 1, lineHeight: 20 }}>{BREATH}</Text>
            </View>
          </View>
        )}

        <Section
          title="Antes de empezar"
          collapsible={expert}
          items={[
            ...setupLines(ex.equip, equipName).flatMap((x) => [`${x.name}:`, ...x.lines.map((l) => `   – ${l}`)]),
            `Peso para empezar: elige uno con el que puedas hacer las repeticiones dejando 2–3 en reserva. Mejor ligero al principio.`,
            `Deberías sentir el trabajo en: ${ex.primary.join(', ')}.`,
            'Si el dolor está en una articulación (no en el músculo), para y baja el peso.',
          ]}
          bullet={false}
        />

        <View style={s.card}>
          <Text style={s.dim}>MÚSCULO PRINCIPAL</Text>
          <Text style={[s.h2, { color: C.accent, marginBottom: 8 }]}>{ex.primary.join(' · ')}</Text>
          {!!ex.secondary.length && (
            <>
              <Text style={s.dim}>TAMBIÉN TRABAJA</Text>
              <Text style={[s.text, { marginBottom: 8 }]}>{ex.secondary.join(' · ')}</Text>
            </>
          )}
          <Text style={s.dim}>EQUIPO</Text>
          <Text style={s.text}>{ex.equip.length ? ex.equip.map(equipName).join(' + ') : 'Peso corporal'}</Text>
        </View>

        <Section title="Detalle paso a paso" items={ex.steps.map((t, i) => `${i + 1}. ${t}`)} bullet={false} collapsible={expert} />
        <Section title="Claves de técnica" items={ex.cues} collapsible={expert} />
        <Section title="Errores comunes" items={ex.mistakes} color={C.danger} collapsible={expert} />
        <Section title="Cómo evitar lesiones" items={ex.safety} collapsible={expert} />
        <Section title="Para sacarle más provecho" items={ex.optimize} color={C.accent} collapsible={expert} />

        <View style={[s.card, { backgroundColor: C.card2 }]}>
          <View style={[s.row, { gap: 8, alignItems: 'flex-start' }]}>
            <Ionicons name="information-circle-outline" size={20} color={C.dim} />
            <Text style={{ color: C.dim, flex: 1, lineHeight: 19, fontSize: 12.5 }}>
              Las animaciones son ilustraciones esquemáticas, vistas de lado, para entender el movimiento. La postura exacta y la posición de los pies pueden variar según tu cuerpo y la máquina. Si dudas, pídele a un entrenador que revise tu técnica. Si sientes dolor, para. Información educativa; no sustituye a un profesional.
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

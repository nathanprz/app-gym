import React, { useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import Figure, { muscleGroups } from './Figure';
import VideoClip from './VideoClip';
import { VIDEOS } from './videos';
import { Exercise, GROUP_NAMES } from './exTypes';
import { equipName } from './equipment';
import { C, s } from './theme';

function Section({ title, items, color, bullet = true }: { title: string; items: string[]; color?: string; bullet?: boolean }) {
  if (!items.length) return null;
  return (
    <View style={[s.card, { marginBottom: 10 }]}>
      <Text style={[s.h2, { marginBottom: 6, color: color ?? C.text }]}>{title}</Text>
      {items.map((t, i) => (
        <Text key={i} style={[s.text, { marginBottom: 5, lineHeight: 21 }]}>
          {bullet ? '• ' : ''}
          {t}
        </Text>
      ))}
    </View>
  );
}

export default function ExerciseDetail({ ex, onClose }: { ex: Exercise; onClose: () => void }) {
  const [slow, setSlow] = useState(false);
  const [playing, setPlaying] = useState(true);

  return (
    <View style={s.screen}>
      <View style={[s.row, { padding: 12, justifyContent: 'space-between' }]}>
        <TouchableOpacity onPress={onClose} style={s.btnGhost}>
          <Text style={s.btnGhostText}>← Volver</Text>
        </TouchableOpacity>
        <Text style={[s.dim, { textTransform: 'uppercase' }]}>{GROUP_NAMES[ex.group]} · {ex.level}</Text>
      </View>
      <ScrollView contentContainerStyle={s.pad}>
        <Text style={s.h1}>{ex.name}</Text>

        <View style={{ alignItems: 'center', marginBottom: 8 }}>
          {VIDEOS[ex.id] ? (
            <VideoClip source={VIDEOS[ex.id]} size={260} />
          ) : (
            <>
              <Figure anim={ex.anim} groups={muscleGroups(ex)} size={260} playing={playing} periodMs={slow ? 6500 : 3600} />
              <View style={[s.row, { gap: 8, marginTop: 10 }]}>
                <TouchableOpacity style={s.btnGhost} onPress={() => setPlaying((p) => !p)}>
                  <Text style={s.btnGhostText}>{playing ? '⏸ Pausar' : '▶ Reproducir'}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[s.btnGhost, slow && { backgroundColor: C.accent }]} onPress={() => setSlow((v) => !v)}>
                  <Text style={[s.btnGhostText, slow && { color: C.accentText }]}>🐢 Lento</Text>
                </TouchableOpacity>
              </View>
            </>
          )}
          <Text style={[s.dim, { marginTop: 8 }]}>Tempo: {ex.tempo}</Text>
        </View>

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

        <Section title="Cómo hacerlo" items={ex.steps.map((t, i) => `${i + 1}. ${t}`)} bullet={false} />
        <Section title="Claves de técnica" items={ex.cues} />
        <Section title="Errores comunes" items={ex.mistakes} color={C.danger} />
        <Section title="Cómo evitar lesiones" items={ex.safety} />
        <Section title="Para sacarle más provecho" items={ex.optimize} color={C.accent} />

        <Text style={[s.dim, { marginTop: 8, lineHeight: 18 }]}>
          Información educativa general. Si tienes dolor, una lesión o una condición médica, consulta a un profesional antes de entrenar.
        </Text>
      </ScrollView>
    </View>
  );
}

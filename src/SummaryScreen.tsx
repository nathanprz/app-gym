import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Settings, WorkoutLog } from './store';
import { detectPRs, nextPlanned, volumeKg, workoutsThisWeek } from './tools';
import { C, s } from './theme';

type Props = { log: WorkoutLog; before: WorkoutLog[]; settings: Settings; onClose: () => void };

export default function SummaryScreen({ log, before, settings, onClose }: Props) {
  const prs = detectPRs(log, before);
  const vol = volumeKg(log);
  const prev = [...before].filter((l) => l.routineName === log.routineName).sort((a, b) => b.date.localeCompare(a.date))[0];
  const prevVol = prev ? volumeKg(prev) : 0;
  const diff = prevVol > 0 ? ((vol - prevVol) / prevVol) * 100 : null;
  const sets = log.entries.reduce((a, e) => a + e.sets.length, 0);
  const goal = settings.weekdays?.length || settings.days;
  const done = workoutsThisWeek([...before, log]);
  const next = nextPlanned(settings.weekdays);
  const rirs = log.entries.flatMap((e) => e.sets).filter((x) => x.rir !== undefined).map((x) => x.rir as number);
  const avgRir = rirs.length ? rirs.reduce((a, b) => a + b, 0) / rirs.length : null;

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.pad}>
      <Text style={{ fontSize: 44, textAlign: 'center' }}>{prs.length ? '🏆' : '✅'}</Text>
      <Text style={[s.h1, { textAlign: 'center' }]}>¡Entreno completado!</Text>

      <View style={[s.row, { gap: 10, marginBottom: 12 }]}>
        {[
          [`${Math.round(log.durationSec / 60)}`, 'minutos'],
          [`${sets}`, 'series'],
          [`${Math.round(vol)}`, 'kg movidos'],
        ].map(([n, l]) => (
          <View key={l} style={[s.card, { flex: 1, marginBottom: 0, alignItems: 'center' }]}>
            <Text style={{ color: C.accent, fontSize: 24, fontWeight: '800' }}>{n}</Text>
            <Text style={s.dim}>{l}</Text>
          </View>
        ))}
      </View>

      {diff !== null && (
        <View style={s.card}>
          <Text style={s.text}>
            Volumen vs. tu último «{log.routineName}»:{' '}
            <Text style={{ color: diff >= 0 ? C.accent : '#F2C94C', fontWeight: '800' }}>{diff >= 0 ? '+' : ''}{diff.toFixed(0)} %</Text>
          </Text>
        </View>
      )}

      {prs.length > 0 && (
        <View style={[s.card, { borderColor: C.accent }]}>
          <Text style={[s.h2, { color: C.accent, marginBottom: 6 }]}>Nuevos récords</Text>
          {prs.map((p) => (
            <Text key={p.name + p.kind} style={s.text}>
              • {p.name}: {p.kind === 'peso' ? `${p.value} kg (mejor peso)` : `1RM estimado ${p.value} kg`}
            </Text>
          ))}
        </View>
      )}

      {avgRir !== null && (
        <View style={s.card}>
          <Text style={s.text}>
            RIR medio: {avgRir.toFixed(1)}{' '}
            <Text style={s.dim}>
              {avgRir > 3 ? '· series algo fáciles: puedes subir carga.' : avgRir < 0.5 ? '· muy cerca del fallo: vigila la fatiga.' : '· buen rango para progresar.'}
            </Text>
          </Text>
        </View>
      )}

      <View style={s.card}>
        <Text style={s.text}>Esta semana: {done} / {goal} entrenos</Text>
        {next && <Text style={[s.dim, { marginTop: 4 }]}>Próximo entreno planificado: {next.today ? 'hoy' : next.name}</Text>}
        {!next && <Text style={[s.dim, { marginTop: 4 }]}>Define tus días en Rutinas → «Planificar mi semana».</Text>}
      </View>

      <Text style={[s.dim, { lineHeight: 18, marginBottom: 12 }]}>
        Recuerda: proteína y sueño también cuentan. Anótalos hoy en Progreso → Hábitos.
      </Text>
      <TouchableOpacity style={s.btn} onPress={onClose}>
        <Text style={s.btnText}>Ver mi progreso</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

import React, { useState } from 'react';
import { Alert, Share, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { BodyEntry, exportAll, importAll, uid } from './store';
import { C, s } from './theme';

type Props = { body: BodyEntry[]; onBody: (b: BodyEntry[]) => void; onRestored: () => void };

export default function DataPanel({ body, onBody, onRestored }: Props) {
  const [w, setW] = useState('');
  const [waist, setWaist] = useState('');
  const [paste, setPaste] = useState('');
  const [showImport, setShowImport] = useState(false);

  const sorted = [...body].sort((a, b) => a.date.localeCompare(b.date));
  const last = sorted.slice(-8);
  const min = Math.min(...last.map((x) => x.weight));
  const max = Math.max(...last.map((x) => x.weight));
  const first = sorted[0];
  const latest = sorted[sorted.length - 1];

  const add = () => {
    const weight = Number(w.replace(',', '.'));
    const wa = Number(waist.replace(',', '.'));
    if (!weight || weight < 20 || weight > 400) {
      Alert.alert('Peso no válido', 'Escribe tu peso en kg.');
      return;
    }
    onBody([...body, { id: uid(), date: new Date().toISOString(), weight, ...(wa ? { waist: wa } : {}) }]);
    setW('');
    setWaist('');
  };

  const doExport = async () => {
    try {
      await Share.share({ message: await exportAll() });
    } catch {
      Alert.alert('No se pudo compartir', 'Inténtalo de nuevo.');
    }
  };

  const doImport = () =>
    Alert.alert('Restaurar copia', 'Esto reemplazará tus datos actuales. ¿Continuar?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Restaurar',
        style: 'destructive',
        onPress: async () => {
          try {
            await importAll(paste.trim());
            setPaste('');
            setShowImport(false);
            onRestored();
            Alert.alert('Listo', 'Datos restaurados.');
          } catch {
            Alert.alert('Copia no válida', 'Revisa que hayas pegado el texto completo de la copia.');
          }
        },
      },
    ]);

  return (
    <View>
      <Text style={[s.h2, { marginVertical: 8 }]}>Peso y medidas</Text>
      <View style={s.card}>
        {latest && (
          <Text style={[s.text, { marginBottom: 8 }]}>
            Actual: <Text style={{ color: C.accent, fontWeight: '800' }}>{latest.weight} kg</Text>
            {first && first.id !== latest.id ? `  ·  cambio ${(latest.weight - first.weight > 0 ? '+' : '') + (latest.weight - first.weight).toFixed(1)} kg` : ''}
            {latest.waist ? `  ·  cintura ${latest.waist} cm` : ''}
          </Text>
        )}
        {last.length > 1 && (
          <View style={[s.row, { alignItems: 'flex-end', height: 50, gap: 4, marginBottom: 8 }]}>
            {last.map((x) => (
              <View key={x.id} style={{ flex: 1, height: 8 + ((x.weight - min) / (max - min || 1)) * 42, backgroundColor: C.card2, borderRadius: 4 }} />
            ))}
          </View>
        )}
        <View style={[s.row, { gap: 8 }]}>
          <TextInput style={[s.input, { flex: 1 }]} keyboardType="decimal-pad" value={w} onChangeText={setW} placeholder="Peso (kg)" placeholderTextColor={C.dim} />
          <TextInput style={[s.input, { flex: 1 }]} keyboardType="decimal-pad" value={waist} onChangeText={setWaist} placeholder="Cintura (cm)" placeholderTextColor={C.dim} />
          <TouchableOpacity style={s.btn} onPress={add}>
            <Text style={s.btnText}>Añadir</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Text style={[s.h2, { marginVertical: 8 }]}>Copia de seguridad</Text>
      <View style={s.card}>
        <Text style={[s.dim, { marginBottom: 10, lineHeight: 18 }]}>
          Tus datos viven solo en este móvil. Exporta una copia (por ejemplo a tus notas o a un correo) para no perderla si cambias de teléfono.
        </Text>
        <View style={[s.row, { gap: 8 }]}>
          <TouchableOpacity style={[s.btn, { flex: 1 }]} onPress={doExport}>
            <Text style={s.btnText}>Exportar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[s.btnGhost, { flex: 1 }]} onPress={() => setShowImport((v) => !v)}>
            <Text style={s.btnGhostText}>Restaurar</Text>
          </TouchableOpacity>
        </View>
        {showImport && (
          <View style={{ marginTop: 10 }}>
            <TextInput
              style={[s.input, { minHeight: 90, textAlignVertical: 'top' }]}
              multiline
              value={paste}
              onChangeText={setPaste}
              placeholder="Pega aquí el texto de tu copia"
              placeholderTextColor={C.dim}
            />
            <TouchableOpacity style={[s.btn, { marginTop: 8 }]} onPress={doImport} disabled={!paste.trim()}>
              <Text style={s.btnText}>Restaurar datos</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}

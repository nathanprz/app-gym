import React, { useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { platesPerSide } from './tools';
import { C, s } from './theme';

export default function PlateCalculator({ onClose }: { onClose: () => void }) {
  const [target, setTarget] = useState('');
  const [bar, setBar] = useState(20);
  const t = Number(target.replace(',', '.')) || 0;
  const r = t > bar ? platesPerSide(t, bar) : null;

  return (
    <View style={s.screen}>
      <View style={{ padding: 12 }}>
        <TouchableOpacity onPress={onClose} style={[s.btnGhost, { alignSelf: 'flex-start' }]}>
          <Text style={s.btnGhostText}>← Volver</Text>
        </TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
        <Text style={s.h1}>Calculadora de discos</Text>
        <Text style={[s.dim, { marginBottom: 6 }]}>Peso total objetivo (kg)</Text>
        <TextInput style={s.input} keyboardType="decimal-pad" value={target} onChangeText={setTarget} placeholder="Ej: 87.5" placeholderTextColor={C.dim} />
        <Text style={[s.dim, { marginTop: 14, marginBottom: 6 }]}>Peso de la barra</Text>
        <View style={[s.row, { gap: 8 }]}>
          {[10, 15, 20].map((b) => (
            <TouchableOpacity key={b} onPress={() => setBar(b)} style={[s.btnGhost, bar === b && { backgroundColor: C.accent }]}>
              <Text style={[s.btnGhostText, bar === b && { color: C.accentText }]}>{b} kg</Text>
            </TouchableOpacity>
          ))}
        </View>
        {r && (
          <View style={[s.card, { marginTop: 20 }]}>
            <Text style={s.dim}>POR CADA LADO</Text>
            <Text style={[s.h1, { color: C.accent, marginTop: 6 }]}>{r.plates.length ? r.plates.join(' + ') : 'Solo la barra'}</Text>
            <Text style={s.text}>Total conseguido: {r.achieved} kg</Text>
            {Math.abs(r.achieved - t) > 0.01 && (
              <Text style={[s.dim, { marginTop: 6 }]}>No es posible exactamente {t} kg con discos de 1,25 kg o más; se usó el valor más cercano por debajo.</Text>
            )}
          </View>
        )}
        <Text style={[s.dim, { marginTop: 12 }]}>Discos considerados: 25, 20, 15, 10, 5, 2,5 y 1,25 kg.</Text>
      </ScrollView>
    </View>
  );
}

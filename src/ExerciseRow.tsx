import React, { memo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Figure, { muscleGroups } from './Figure';
import { Exercise, GROUP_NAMES } from './exTypes';
import { C, s } from './theme';

export function TypeTag({ compound }: { compound: boolean }) {
  return (
    <View style={{ alignSelf: 'flex-start', backgroundColor: compound ? 'rgba(182,242,60,0.16)' : 'rgba(139,144,160,0.2)', borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2, marginTop: 4 }}>
      <Text style={{ color: compound ? C.accent : C.dim, fontSize: 11, fontWeight: '700' }}>{compound ? 'COMPUESTO' : 'AISLADO'}</Text>
    </View>
  );
}

type Props = { ex: Exercise; onPress: (ex: Exercise) => void; add?: boolean };

/** Fila de la lista: memorizada para que al hacer scroll no se vuelva a dibujar. */
function Row({ ex, onPress, add }: Props) {
  return (
    <TouchableOpacity style={[s.card, s.row, { gap: 12, padding: 10, marginBottom: 10 }]} onPress={() => onPress(ex)}>
      <Figure anim={ex.anim} groups={muscleGroups(ex)} size={72} playing={false} still={1} />
      <View style={{ flex: 1 }}>
        <Text style={s.h2}>{ex.name}</Text>
        <Text style={[s.dim, { marginTop: 2 }]}>{GROUP_NAMES[ex.group]} · {ex.primary[0]}</Text>
        <TypeTag compound={ex.compound} />
      </View>
      {add && <Ionicons name="add-circle-outline" size={26} color={C.accent} />}
    </TouchableOpacity>
  );
}
export default memo(Row);

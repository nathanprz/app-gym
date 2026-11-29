import React, { useState } from 'react';
import { Alert, ScrollView, Share, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import RoutineBuilder, { RoutineTable } from './RoutineBuilder';
import SuggestedRoutines from './SuggestedRoutines';
import { decodeRoutine, shareMessage } from './shareRoutine';
import { Routine, Settings, uid } from './store';
import { C, s } from './theme';

type Props = {
  routines: Routine[];
  settings: Settings;
  onSettings: (x: Settings) => void;
  onChange: (r: Routine[]) => void;
  onStart: (r: Routine) => void;
  header?: React.ReactNode;
};

function ModeSwitch({ settings, onSettings }: { settings: Settings; onSettings: (x: Settings) => void }) {
  const mode = settings.mode ?? 'principiante';
  return (
    <View style={{ marginBottom: 12 }}>
      <View style={{ flexDirection: 'row', backgroundColor: C.card, borderRadius: 12, padding: 4, borderWidth: 1, borderColor: C.border }}>
        {([['principiante', 'Principiante'], ['experto', 'Experto']] as const).map(([k, l]) => (
          <TouchableOpacity key={k} onPress={() => onSettings({ ...settings, mode: k })} style={{ flex: 1, paddingVertical: 8, borderRadius: 9, alignItems: 'center', backgroundColor: mode === k ? C.accent : 'transparent' }}>
            <Text style={{ color: mode === k ? C.accentText : C.dim, fontWeight: '800' }}>{l}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={[s.dim, { fontSize: 12, marginTop: 6, lineHeight: 17 }]}>
        {mode === 'principiante' ? 'Verás todas las guías paso a paso en cada ejercicio.' : 'Las guías se muestran resumidas: abres solo lo que necesitas.'}
      </Text>
    </View>
  );
}

export default function RoutinesScreen({ routines, settings, onSettings, onChange, onStart, header }: Props) {
  const [view, setView] = useState<'list' | 'suggest'>('list');
  const [editing, setEditing] = useState<Routine | null | 'new'>(null);
  const [showImport, setShowImport] = useState(false);
  const [code, setCode] = useState('');

  if (editing)
    return (
      <RoutineBuilder
        initial={editing === 'new' ? null : editing}
        myEquipment={settings.equipment}
        onCancel={() => setEditing(null)}
        onSave={(r) => {
          onChange(routines.some((x) => x.id === r.id) ? routines.map((x) => (x.id === r.id ? r : x)) : [...routines, r]);
          setEditing(null);
        }}
      />
    );

  if (view === 'suggest')
    return <SuggestedRoutines settings={settings} onSettings={onSettings} onAdd={(r) => onChange([...routines, ...r.map((x) => ({ ...x, id: uid() }))])} onClose={() => setView('list')} />;

  const remove = (r: Routine) =>
    Alert.alert('Borrar rutina', `¿Borrar «${r.name}»?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Borrar', style: 'destructive', onPress: () => onChange(routines.filter((x) => x.id !== r.id)) },
    ]);

  const share = async (r: Routine) => {
    try {
      await Share.share({ message: shareMessage(r) });
    } catch {
      Alert.alert('No se pudo compartir', 'Inténtalo de nuevo.');
    }
  };

  const doImport = () => {
    const r = decodeRoutine(code);
    if (!r) return Alert.alert('Código no válido', 'Pega el mensaje completo que te compartieron (debe incluir la parte que empieza con FORJA:).');
    onChange([...routines, r]);
    setCode('');
    setShowImport(false);
    Alert.alert('Listo', `Se agregó «${r.name}» a tus rutinas.`);
  };

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
      <Text style={s.h1}>Mis rutinas</Text>
      <ModeSwitch settings={settings} onSettings={onSettings} />
      {header}

      {routines.length === 0 ? (
        <View style={[s.card, { alignItems: 'center', paddingVertical: 28 }]}>
          <Ionicons name="clipboard-outline" size={44} color={C.dim} />
          <Text style={[s.h2, { marginTop: 10 }]}>Aún no tienes rutinas</Text>
          <Text style={[s.dim, { textAlign: 'center', marginTop: 6, marginBottom: 16, lineHeight: 19 }]}>
            Crea la tuya: elige tus ejercicios, cuántas series y repeticiones, y la app te lo recuerda al entrenar.
          </Text>
          <TouchableOpacity style={[s.btn, s.row, { gap: 8, paddingHorizontal: 22 }]} onPress={() => setEditing('new')}>
            <Ionicons name="add" size={20} color={C.accentText} />
            <Text style={s.btnText}>Agregar nueva rutina</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {routines.map((r) => (
            <View key={r.id} style={s.card}>
              <View style={[s.row, { justifyContent: 'space-between', marginBottom: 10 }]}>
                <Text style={[s.h2, { flex: 1, paddingRight: 8 }]}>{r.name}</Text>
                <TouchableOpacity onPress={() => share(r)} hitSlop={8} style={[s.row, { gap: 4 }]}>
                  <Ionicons name="share-social-outline" size={20} color={C.accent} />
                  <Text style={{ color: C.accent, fontWeight: '700', fontSize: 12 }}>Compartir</Text>
                </TouchableOpacity>
              </View>
              <RoutineTable exercises={r.exercises} />
              <View style={[s.row, { gap: 8, marginTop: 12 }]}>
                <TouchableOpacity style={[s.btn, s.row, { flex: 1, gap: 6, justifyContent: 'center' }]} onPress={() => onStart(r)}>
                  <Ionicons name="play" size={16} color={C.accentText} />
                  <Text style={s.btnText}>Empezar</Text>
                </TouchableOpacity>
                <TouchableOpacity style={s.btnGhost} onPress={() => setEditing(r)}>
                  <Ionicons name="create-outline" size={20} color={C.text} />
                </TouchableOpacity>
                <TouchableOpacity style={s.btnGhost} onPress={() => remove(r)}>
                  <Ionicons name="trash-outline" size={20} color={C.danger} />
                </TouchableOpacity>
              </View>
            </View>
          ))}
          <TouchableOpacity style={[s.btn, s.row, { gap: 8, justifyContent: 'center' }]} onPress={() => setEditing('new')}>
            <Ionicons name="add" size={20} color={C.accentText} />
            <Text style={s.btnText}>Agregar nueva rutina</Text>
          </TouchableOpacity>
        </>
      )}

      <View style={[s.row, { gap: 8, marginTop: 10 }]}>
        <TouchableOpacity style={[s.btnGhost, s.row, { flex: 1, gap: 6, justifyContent: 'center' }]} onPress={() => setShowImport((v) => !v)}>
          <Ionicons name="download-outline" size={18} color={C.text} />
          <Text style={s.btnGhostText}>Importar rutina</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[s.btnGhost, s.row, { flex: 1, gap: 6, justifyContent: 'center' }]} onPress={() => setView('suggest')}>
          <Ionicons name="bulb-outline" size={18} color={C.text} />
          <Text style={s.btnGhostText}>Ideas de rutinas</Text>
        </TouchableOpacity>
      </View>

      {showImport && (
        <View style={[s.card, { marginTop: 10 }]}>
          <Text style={[s.dim, { marginBottom: 8, lineHeight: 18 }]}>Pega aquí el mensaje que te compartieron desde Forja.</Text>
          <TextInput style={[s.input, { minHeight: 90, textAlignVertical: 'top' }]} multiline value={code} onChangeText={setCode} placeholder="Pega aquí…" placeholderTextColor={C.dim} />
          <TouchableOpacity style={[s.btn, { marginTop: 8 }]} onPress={doImport} disabled={!code.trim()}>
            <Text style={s.btnText}>Agregar rutina</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

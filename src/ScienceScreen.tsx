import React, { useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScienceCards from './ScienceCards';
import ScienceGlossary from './ScienceGlossary';
import ScienceTools from './ScienceTools';
import { C, s } from './theme';

type Tab = 'tips' | 'tools' | 'gloss';
const TABS: [Tab, string, string][] = [
  ['tips', 'Tips', 'bulb'],
  ['tools', 'Herramientas', 'calculator'],
  ['gloss', 'Glosario', 'book'],
];

export default function ScienceScreen() {
  const [tab, setTab] = useState<Tab>('tips');
  return (
    <ScrollView style={s.screen} contentContainerStyle={{ paddingBottom: 30 }}>
      <View style={{ paddingHorizontal: 16, paddingTop: 4 }}>
        <Text style={s.h1}>Ciencia</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8, paddingBottom: 14 }}>
        {TABS.map(([k, label, icon]) => (
          <TouchableOpacity key={k} onPress={() => setTab(k)} style={[s.btnGhost, s.row, { gap: 6, paddingVertical: 9 }, tab === k && { backgroundColor: C.accent }]}>
            <Ionicons name={icon as keyof typeof Ionicons.glyphMap} size={16} color={tab === k ? C.accentText : C.text} />
            <Text style={[s.btnGhostText, tab === k && { color: C.accentText }]}>{label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      {tab === 'tips' && <ScienceCards />}
      {tab === 'tools' && <ScienceTools />}
      {tab === 'gloss' && <ScienceGlossary />}
      <Text style={[s.dim, { textAlign: 'center', marginTop: 8, paddingHorizontal: 24, lineHeight: 17, fontSize: 12 }]}>
        Información educativa; no sustituye el consejo de un profesional sanitario o de un entrenador.
      </Text>
    </ScrollView>
  );
}

import React, { useEffect, useState } from 'react';
import { SafeAreaView, Text, TouchableOpacity, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import ExercisesScreen from './src/ExercisesScreen';
import PlanCard from './src/PlanCard';
import SummaryScreen from './src/SummaryScreen';
import MyGymScreen from './src/MyGymScreen';
import ProgressScreen from './src/ProgressScreen';
import ScienceScreen from './src/ScienceScreen';
import RoutinesScreen from './src/RoutinesScreen';
import WorkoutScreen from './src/WorkoutScreen';
import { DEFAULT_SETTINGS, Routine, Settings, WorkoutLog, loadLogs, loadRoutines, loadSettings, loadBody, saveBody, BodyEntry, Habit, loadHabits, saveHabits, saveLogs, saveRoutines, saveSettings } from './src/store';
import { C, s } from './src/theme';

type Tab = 'routines' | 'exercises' | 'gym' | 'progress' | 'science';

export default function App() {
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<Tab>('routines');
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [logs, setLogs] = useState<WorkoutLog[]>([]);
  const [active, setActive] = useState<Routine | null>(null);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [body, setBody] = useState<BodyEntry[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [summary, setSummary] = useState<{ log: WorkoutLog; before: WorkoutLog[] } | null>(null);

  const reload = async () => {
    setRoutines(await loadRoutines());
    setLogs(await loadLogs());
    setSettings(await loadSettings());
    setBody(await loadBody());
    setHabits(await loadHabits());
  };

  useEffect(() => {
    reload().then(() => setReady(true));
  }, []);

  const changeRoutines = (r: Routine[]) => {
    setRoutines(r);
    saveRoutines(r);
  };
  const changeSettings = (x: Settings) => {
    setSettings(x);
    saveSettings(x);
  };
  const changeLogs = (l: WorkoutLog[]) => {
    setLogs(l);
    saveLogs(l);
  };

  if (!ready) return <View style={s.screen} />;

  return (
    <SafeAreaView style={[s.screen, { paddingTop: 28 }]}>
      <StatusBar style="light" />
      {summary ? (
        <SummaryScreen log={summary.log} before={summary.before} settings={settings} onClose={() => setSummary(null)} />
      ) : active ? (
        <WorkoutScreen
          routine={active}
          logs={logs}
          onCancel={() => setActive(null)}
          onFinish={(log) => {
            setSummary({ log, before: logs });
            changeLogs([...logs, log]);
            setActive(null);
            setTab('progress');
          }}
        />
      ) : (
        <>
          <View style={{ flex: 1 }}>
            {tab === 'routines' && <RoutinesScreen routines={routines} myEquipment={settings.equipment} onChange={changeRoutines} onStart={setActive} header={<PlanCard settings={settings} onSettings={changeSettings} logs={logs} />} />}
            {tab === 'exercises' && <ExercisesScreen myEquipment={settings.equipment} />}
            {tab === 'gym' && (
              <MyGymScreen
                settings={settings}
                onSettings={changeSettings}
                onApply={(r) => {
                  changeRoutines([...routines, ...r]);
                  setTab('routines');
                }}
              />
            )}
            {tab === 'progress' && <ProgressScreen
                logs={logs}
                onDelete={(id) => changeLogs(logs.filter((l) => l.id !== id))}
                body={body}
                goal={settings.goal}
                habits={habits}
                onHabits={(h) => {
                  setHabits(h);
                  saveHabits(h);
                }}
                onBody={(b) => {
                  setBody(b);
                  saveBody(b);
                }}
                onRestored={reload}
              />}
            {tab === 'science' && <ScienceScreen />}
          </View>
          <View style={{ flexDirection: 'row', backgroundColor: C.card, borderTopWidth: 1, borderTopColor: C.border }}>
            {(
              [
                ['routines', 'Rutinas', 'clipboard'],
                ['exercises', 'Ejercicios', 'body'],
                ['gym', 'Mi gym', 'storefront'],
                ['progress', 'Progreso', 'stats-chart'],
                ['science', 'Ciencia', 'flask'],
              ] as [Tab, string, string][]
            ).map(([key, label, icon]) => {
              const on = tab === key;
              return (
                <TouchableOpacity key={key} style={{ flex: 1, paddingTop: 9, paddingBottom: 8, alignItems: 'center', gap: 3 }} onPress={() => setTab(key)}>
                  <Ionicons name={(on ? icon : `${icon}-outline`) as keyof typeof Ionicons.glyphMap} size={23} color={on ? C.accent : C.dim} />
                  <Text style={{ color: on ? C.accent : C.dim, fontWeight: '700', fontSize: 10.5 }}>{label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

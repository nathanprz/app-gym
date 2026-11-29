import React, { useState } from 'react';
import { Text, View } from 'react-native';
import ExerciseDetail from './ExerciseDetail';
import { ExerciseList } from './ExercisePicker';
import { Exercise } from './exTypes';
import { s } from './theme';

export default function ExercisesScreen({ myEquipment, expert }: { myEquipment: string[]; expert?: boolean }) {
  const [open, setOpen] = useState<Exercise | null>(null);
  if (open) return <ExerciseDetail ex={open} expert={expert} onClose={() => setOpen(null)} />;
  return (
    <View style={s.screen}>
      <ExerciseList myEquipment={myEquipment} onPick={setOpen} header={<Text style={s.h1}>Ejercicios</Text>} />
    </View>
  );
}

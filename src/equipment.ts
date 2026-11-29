export type Equip = { id: string; name: string };
export type EquipGroup = { title: string; items: Equip[] };

export const EQUIPMENT_GROUPS: EquipGroup[] = [
  {
    title: 'Peso libre',
    items: [
      { id: 'barbell', name: 'Barra olímpica y discos' },
      { id: 'ezbar', name: 'Barra Z (EZ)' },
      { id: 'dumbbells', name: 'Mancuernas' },
      { id: 'kettlebell', name: 'Kettlebells' },
      { id: 'trapbar', name: 'Barra hexagonal (trap bar)' },
      { id: 'landmine', name: 'Landmine' },
    ],
  },
  {
    title: 'Bancos y estructuras',
    items: [
      { id: 'flat_bench', name: 'Banco plano' },
      { id: 'incline_bench', name: 'Banco inclinado' },
      { id: 'rack', name: 'Rack / jaula de sentadillas' },
      { id: 'smith', name: 'Máquina Smith' },
      { id: 'pullup_bar', name: 'Barra de dominadas' },
      { id: 'dip_station', name: 'Estación de fondos' },
      { id: 'preacher', name: 'Banco predicador' },
      { id: 'back_ext', name: 'Banco de hiperextensiones' },
    ],
  },
  {
    title: 'Máquinas de pecho y hombro',
    items: [
      { id: 'chest_press', name: 'Press de pecho (máquina)' },
      { id: 'incline_press_m', name: 'Press inclinado (máquina)' },
      { id: 'pec_deck', name: 'Pec deck / mariposa' },
      { id: 'shoulder_press', name: 'Press de hombros (máquina)' },
      { id: 'lateral_raise_m', name: 'Elevaciones laterales (máquina)' },
      { id: 'rear_delt_m', name: 'Deltoides posterior (máquina)' },
    ],
  },
  {
    title: 'Máquinas de espalda y brazos',
    items: [
      { id: 'lat_pulldown', name: 'Jalón al pecho' },
      { id: 'seated_row', name: 'Remo sentado (máquina)' },
      { id: 'tbar_row', name: 'Remo en T / con apoyo en pecho' },
      { id: 'assisted_pullup', name: 'Dominadas asistidas' },
      { id: 'biceps_m', name: 'Curl de bíceps (máquina)' },
      { id: 'triceps_m', name: 'Extensión de tríceps (máquina)' },
    ],
  },
  {
    title: 'Poleas',
    items: [
      { id: 'cable', name: 'Polea ajustable / cruce de poleas' },
      { id: 'cable_row', name: 'Polea baja para remo' },
    ],
  },
  {
    title: 'Máquinas de pierna y glúteo',
    items: [
      { id: 'leg_press', name: 'Prensa de piernas' },
      { id: 'hack', name: 'Sentadilla hack' },
      { id: 'leg_ext', name: 'Extensión de cuádriceps' },
      { id: 'leg_curl_lying', name: 'Curl femoral tumbado' },
      { id: 'leg_curl_seated', name: 'Curl femoral sentado' },
      { id: 'abductor', name: 'Abductores (máquina)' },
      { id: 'adductor', name: 'Aductores (máquina)' },
      { id: 'hip_thrust_m', name: 'Hip thrust (máquina)' },
      { id: 'glute_kick', name: 'Patada de glúteo (máquina)' },
      { id: 'calf_standing', name: 'Gemelos de pie (máquina)' },
      { id: 'calf_seated', name: 'Gemelos sentado (máquina)' },
    ],
  },
  {
    title: 'Core',
    items: [
      { id: 'ab_crunch_m', name: 'Crunch abdominal (máquina)' },
      { id: 'captain_chair', name: 'Silla romana (elevación de piernas)' },
    ],
  },
  {
    title: 'Cardio y otros',
    items: [
      { id: 'treadmill', name: 'Cinta de correr' },
      { id: 'bike', name: 'Bicicleta estática' },
      { id: 'elliptical', name: 'Elíptica' },
      { id: 'rower', name: 'Remo (ergómetro)' },
      { id: 'stairs', name: 'Escaladora' },
      { id: 'bands', name: 'Bandas elásticas' },
      { id: 'trx', name: 'TRX / anillas' },
      { id: 'ropes', name: 'Cuerdas de batalla' },
    ],
  },
];

export const ALL_EQUIPMENT: Equip[] = EQUIPMENT_GROUPS.flatMap((g) => g.items);
export const equipName = (id: string) => ALL_EQUIPMENT.find((e) => e.id === id)?.name ?? id;

/** Presets rápidos para no marcar uno por uno. */
export const PRESETS: { name: string; ids: string[] }[] = [
  { name: 'Solo mi cuerpo', ids: [] },
  { name: 'Casa con mancuernas', ids: ['dumbbells', 'flat_bench', 'bands'] },
  {
    name: 'Gym básico',
    ids: ['barbell', 'dumbbells', 'flat_bench', 'incline_bench', 'rack', 'pullup_bar', 'cable', 'lat_pulldown', 'leg_press', 'leg_ext', 'leg_curl_lying', 'treadmill', 'bike'],
  },
  {
    name: 'Gym completo',
    ids: ALL_EQUIPMENT.map((e) => e.id),
  },
];

import * as A from './arche';
import { EXERCISES_A } from './exercisesA';
import { EXERCISES_B } from './exercisesB';
import { EXERCISES_C } from './exercisesC';
import { EXERCISES_D } from './exercisesD';
import { Exercise, ExerciseData, Group } from './exTypes';
import { Anim } from './rig2';
import { PATTERN_OF_ID } from './simple';

/** Animación (y músculos secundarios resaltados) de los ejercicios con texto propio. */
const VIS: Record<string, { anim: Anim; hl?: Group[] }> = {
  // pecho
  press_banca: { anim: A.benchPress({ impl: 'bar' }), hl: ['triceps', 'hombros'] },
  press_mancuernas: { anim: A.benchPress({ impl: 'db' }), hl: ['triceps', 'hombros'] },
  press_inclinado: { anim: A.benchPress({ impl: 'db', incline: 35 }), hl: ['triceps', 'hombros'] },
  press_pecho_maq: { anim: A.machinePress({ kind: 'chest' }), hl: ['triceps'] },
  press_incl_maq: { anim: A.machinePress({ kind: 'incline' }), hl: ['triceps', 'hombros'] },
  press_banca_smith: { anim: A.benchPress({ impl: 'bar', smith: true }), hl: ['triceps'] },
  pec_deck: { anim: A.fly({ mode: 'deck' }) },
  cruce_poleas: { anim: A.fly({ mode: 'cable' }) },
  flexiones: { anim: A.pushup(), hl: ['triceps', 'hombros'] },
  flexiones_diamante: { anim: A.pushup(), hl: ['pecho'] },
  fondos: { anim: A.dips(), hl: ['triceps'] },
  // espalda
  jalon_pecho: { anim: A.pulldown(), hl: ['biceps'] },
  dominadas: { anim: A.pullup(), hl: ['biceps'] },
  dominadas_asist: { anim: A.pullup({ assist: true }), hl: ['biceps'] },
  remo_polea: { anim: A.seatedRow(), hl: ['biceps'] },
  remo_maquina: { anim: A.seatedRow({ machine: true }), hl: ['biceps'] },
  remo_barra: { anim: A.bentRow({ impl: 'bar' }), hl: ['biceps'] },
  remo_mancuerna: { anim: A.bentRow({ impl: 'db' }), hl: ['biceps'] },
  remo_t: { anim: A.bentRow({ impl: 'bar', support: true }), hl: ['biceps'] },
  remo_trx: { anim: A.invertedRow(), hl: ['biceps'] },
  remo_banda: { anim: A.seatedRow(), hl: ['biceps'] },
  peso_muerto: { anim: A.hinge({ mode: 'deadlift' }), hl: ['gluteos', 'isquios'] },
  peso_muerto_hex: { anim: A.hinge({ mode: 'trap' }), hl: ['gluteos', 'cuadriceps'] },
  face_pull: { anim: A.facePull(), hl: ['hombros'] },
  hiperextensiones: { anim: A.backExtension(), hl: ['gluteos'] },
  superman: { anim: A.superman() },
  // hombros
  press_militar_manc: { anim: A.overheadPress({ impl: 'db' }), hl: ['triceps'] },
  press_hombro_maq: { anim: A.machinePress({ kind: 'shoulder' }), hl: ['triceps'] },
  press_hombro_smith: { anim: A.overheadPress({ impl: 'bar', seated: true }), hl: ['triceps'] },
  elev_laterales: { anim: A.lateral() },
  elev_laterales_polea: { anim: A.lateral({ impl: 'none' }) },
  elev_lat_maq: { anim: A.lateral({ impl: 'none' }) },
  pajaros_maquina: { anim: A.lateral({ mode: 'rear', impl: 'none' }) },
  pull_apart_banda: { anim: A.lateral({ mode: 'pullapart' }) },
  landmine_press: { anim: A.landmine(), hl: ['triceps', 'pecho'] },
  pica: { anim: A.pushup({ mode: 'pike' }), hl: ['triceps'] },
  // brazos
  curl_barra: { anim: A.curl({ impl: 'bar' }) },
  curl_mancuernas: { anim: A.curl({ impl: 'db' }) },
  curl_martillo: { anim: A.curl({ impl: 'db' }) },
  curl_predicador: { anim: A.curl({ impl: 'bar', mode: 'preacher' }) },
  curl_polea: { anim: A.curl({ impl: 'none', mode: 'cable' }) },
  curl_maq: { anim: A.curl({ impl: 'none', mode: 'preacher' }) },
  curl_banda: { anim: A.curl({ impl: 'none' }) },
  pushdown: { anim: A.triceps({ mode: 'pushdown' }) },
  press_frances: { anim: A.triceps({ mode: 'skull', impl: 'bar' }) },
  ext_cabeza: { anim: A.triceps({ mode: 'overhead', impl: 'db' }) },
  fondos_banco: { anim: A.dips({ bench: true }) },
  tri_maq: { anim: A.seatedTriceps() },
  tri_banda: { anim: A.triceps({ mode: 'pushdown' }) },
  // piernas
  sentadilla: { anim: A.squat({ mode: 'back' }), hl: ['gluteos'] },
  sentadilla_goblet: { anim: A.squat({ mode: 'goblet' }), hl: ['gluteos'] },
  sentadilla_smith: { anim: A.squat({ mode: 'smith' }), hl: ['gluteos'] },
  sentadilla_corporal: { anim: A.squat({ mode: 'bw' }), hl: ['gluteos'] },
  sentadilla_bulgara: { anim: A.lunge({ bulgarian: true, impl: 'db' }), hl: ['gluteos'] },
  prensa: { anim: A.legPress(), hl: ['gluteos'] },
  hack: { anim: A.squat({ mode: 'hack' }), hl: ['gluteos'] },
  ext_cuadriceps: { anim: A.legExtension() },
  zancadas: { anim: A.lunge(), hl: ['gluteos'] },
  peso_muerto_rumano: { anim: A.hinge({ mode: 'rdl' }), hl: ['gluteos', 'espalda'] },
  pm_una_pierna: { anim: A.hinge({ mode: 'single' }), hl: ['gluteos'] },
  curl_femoral: { anim: A.legCurl({ lying: true }) },
  curl_femoral_sentado: { anim: A.legCurl() },
  hip_thrust: { anim: A.hipThrust({ impl: 'bar' }), hl: ['isquios'] },
  hip_thrust_maq: { anim: A.hipThrust({ impl: 'none' }), hl: ['isquios'] },
  puente_gluteos: { anim: A.hipThrust({ bench: false }), hl: ['isquios'] },
  swing_kb: { anim: A.hinge({ mode: 'swing' }), hl: ['isquios'] },
  patada_gluteo: { anim: A.kickback() },
  abductores: { anim: A.hipAbduction() },
  aductores: { anim: A.hipAbduction({ adduction: true }) },
  gemelos_pie: { anim: A.calf({ machine: true }) },
  gemelos_sentado: { anim: A.calf({ seated: true }) },
  gemelos_corporal: { anim: A.calf() },
  // core
  plancha: { anim: A.plank() },
  crunch_maquina: { anim: A.crunch({ mode: 'machine' }) },
  crunch_polea: { anim: A.crunch({ mode: 'cable' }) },
  elev_piernas: { anim: A.crunch({ mode: 'legraise' }) },
};

const FALLBACK: Anim = A.plank();

const withVis = (e: ExerciseData): Exercise => {
  const v = VIS[e.id];
  return { ...e, anim: v?.anim ?? FALLBACK, hl: v?.hl ?? e.hl, pat: PATTERN_OF_ID[e.id] };
};

export const EXERCISES: Exercise[] = [...EXERCISES_A, ...EXERCISES_B, ...EXERCISES_C].map(withVis).concat(EXERCISES_D);
export const byId = (id: string) => EXERCISES.find((e) => e.id === id);
export const byName = (name: string) => EXERCISES.find((e) => e.name === name);
export const missingVis = () => [...EXERCISES_A, ...EXERCISES_B, ...EXERCISES_C].filter((e) => !VIS[e.id]).map((e) => e.id);

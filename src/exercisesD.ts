import * as A from './arche';
import { Exercise, Group } from './exTypes';
import { PATTERNS } from './patterns';
import { Anim } from './rig2';

type L = 'principiante' | 'intermedio' | 'avanzado';
type Spec = {
  id: string; name: string; group: Group; pattern: keyof typeof PATTERNS;
  primary: string[]; secondary?: string[]; equip: string[]; compound: boolean; level: L; p?: number;
  anim: Anim; hl?: Group[]; tip?: string; tempo?: string;
};

/** Tipo de movimiento para la explicación sencilla. */
const patOf = (s: Spec): string => {
  if (s.pattern === 'tricepsExt') return /cabeza|frances/.test(s.id) ? 'triLower' : 'triPush';
  if (s.pattern === 'crunch') return /elev/.test(s.id) ? 'legRaise' : 'crunch';
  if (s.id === 'pajaros_manc') return 'lateral';
  return s.pattern;
};

const mk = (s: Spec): Exercise => {
  const pt = PATTERNS[s.pattern];
  return {
    id: s.id, name: s.name, group: s.group, primary: s.primary, secondary: s.secondary ?? [], equip: s.equip,
    compound: s.compound, p: s.p ?? 7, level: s.level, steps: pt.steps, cues: pt.cues, mistakes: pt.mistakes, safety: pt.safety,
    optimize: s.tip ? [s.tip, ...pt.optimize] : pt.optimize, tempo: s.tempo ?? pt.tempo, anim: s.anim, hl: s.hl, pat: patOf(s),
  };
};

const PEC = ['Pectoral mayor'];
const DELT = ['Deltoides anterior'];
const TRI = 'Tríceps';
const DORS = ['Dorsal ancho'];

export const EXERCISES_D: Exercise[] = [
  // ───── Pecho ─────
  mk({ id: 'press_incl_barra', name: 'Press inclinado con barra', group: 'pecho', pattern: 'press', primary: ['Pectoral mayor (haz clavicular)'], secondary: [...DELT, TRI], equip: ['barbell', 'incline_bench'], compound: true, level: 'intermedio', anim: A.benchPress({ impl: 'bar', incline: 35 }), hl: ['hombros', 'triceps'], tip: 'Inclinación de ~30°: más alta se convierte en un press de hombros.' }),
  mk({ id: 'press_incl_smith', name: 'Press inclinado en Smith', group: 'pecho', pattern: 'press', primary: ['Pectoral mayor (haz clavicular)'], secondary: [...DELT, TRI], equip: ['smith', 'incline_bench'], compound: true, level: 'principiante', anim: A.benchPress({ impl: 'bar', incline: 35, smith: true }), hl: ['hombros', 'triceps'] }),
  mk({ id: 'press_suelo', name: 'Press en el suelo con mancuernas', group: 'pecho', pattern: 'press', primary: PEC, secondary: [...DELT, TRI], equip: ['dumbbells'], compound: true, level: 'principiante', anim: A.benchPress({ impl: 'db', floor: true }), hl: ['triceps'], tip: 'Si no tienes banco, el suelo frena el recorrido y cuida el hombro.' }),
  mk({ id: 'press_manc_neutro', name: 'Press de pecho con mancuernas, agarre neutro', group: 'pecho', pattern: 'press', primary: PEC, secondary: [...DELT, TRI], equip: ['dumbbells', 'flat_bench'], compound: true, level: 'principiante', anim: A.benchPress({ impl: 'db' }), hl: ['triceps'], tip: 'Con las palmas enfrentadas los codos quedan más cerca del cuerpo: más amable con el hombro.' }),
  mk({ id: 'aperturas_manc', name: 'Aperturas con mancuernas', group: 'pecho', pattern: 'fly', primary: PEC, secondary: DELT, equip: ['dumbbells', 'flat_bench'], compound: false, level: 'intermedio', anim: A.fly({ mode: 'bench' }) }),
  mk({ id: 'aperturas_incl', name: 'Aperturas inclinadas con mancuernas', group: 'pecho', pattern: 'fly', primary: ['Pectoral mayor (haz clavicular)'], secondary: DELT, equip: ['dumbbells', 'incline_bench'], compound: false, level: 'intermedio', anim: A.fly({ mode: 'bench' }) }),
  mk({ id: 'cruce_bajo', name: 'Cruce de poleas, de abajo hacia arriba', group: 'pecho', pattern: 'fly', primary: ['Pectoral mayor (haz clavicular)'], secondary: DELT, equip: ['cable'], compound: false, level: 'intermedio', anim: A.fly({ mode: 'cable' }) }),
  mk({ id: 'flexiones_pies', name: 'Flexiones con pies elevados', group: 'pecho', pattern: 'pushup', primary: ['Pectoral mayor (haz clavicular)'], secondary: [...DELT, TRI, 'Core'], equip: [], compound: true, level: 'intermedio', anim: A.pushup({ feetUp: true }), hl: ['hombros', 'triceps'], tip: 'Apoya los pies en un banco: cuanto más alto, más trabajo de hombro y pecho superior.' }),
  mk({ id: 'flexiones_ancha', name: 'Flexiones con agarre ancho', group: 'pecho', pattern: 'pushup', primary: PEC, secondary: [...DELT, 'Core'], equip: [], compound: true, level: 'principiante', anim: A.pushup() }),
  mk({ id: 'press_cerrado', name: 'Press de banca con agarre cerrado', group: 'triceps', pattern: 'press', primary: [TRI, 'Pectoral mayor'], secondary: DELT, equip: ['barbell', 'flat_bench'], compound: true, level: 'intermedio', anim: A.benchPress({ impl: 'bar' }), hl: ['pecho'], tip: 'Manos a la anchura de los hombros: más tríceps. No las juntes demasiado (estresa las muñecas).' }),

  // ───── Espalda ─────
  mk({ id: 'jalon_estrecho', name: 'Jalón con agarre estrecho', group: 'espalda', pattern: 'pulldown', primary: DORS, secondary: ['Bíceps', 'Romboides'], equip: ['lat_pulldown'], compound: true, level: 'principiante', anim: A.pulldown(), hl: ['biceps'] }),
  mk({ id: 'jalon_supino', name: 'Jalón con agarre supino', group: 'espalda', pattern: 'pulldown', primary: DORS, secondary: ['Bíceps'], equip: ['lat_pulldown'], compound: true, level: 'principiante', anim: A.pulldown(), hl: ['biceps'], tip: 'Con las palmas hacia ti participa más el bíceps.' }),
  mk({ id: 'jalon_una_mano', name: 'Jalón a una mano en polea', group: 'espalda', pattern: 'pulldown', primary: DORS, secondary: ['Bíceps', 'Core'], equip: ['cable'], compound: true, level: 'intermedio', anim: A.pulldown(), hl: ['biceps'] }),
  mk({ id: 'dominadas_supinas', name: 'Dominadas con agarre supino (chin-up)', group: 'espalda', pattern: 'pullup', primary: [...DORS, 'Bíceps'], secondary: ['Trapecio inferior'], equip: ['pullup_bar'], compound: true, level: 'avanzado', anim: A.pullup(), hl: ['biceps'] }),
  mk({ id: 'dominadas_neutras', name: 'Dominadas con agarre neutro', group: 'espalda', pattern: 'pullup', primary: DORS, secondary: ['Bíceps', 'Trapecio inferior'], equip: ['pullup_bar'], compound: true, level: 'avanzado', anim: A.pullup(), hl: ['biceps'] }),
  mk({ id: 'remo_pendlay', name: 'Remo Pendlay', group: 'espalda', pattern: 'rowBent', primary: [...DORS, 'Trapecio'], secondary: ['Erectores', 'Bíceps'], equip: ['barbell'], compound: true, level: 'avanzado', anim: A.bentRow({ impl: 'bar' }), hl: ['biceps'], tip: 'La barra parte del suelo en cada repetición: tira explosivo y baja controlado.' }),
  mk({ id: 'remo_barra_supino', name: 'Remo con barra agarre supino', group: 'espalda', pattern: 'rowBent', primary: [...DORS, 'Bíceps'], secondary: ['Trapecio', 'Erectores'], equip: ['barbell'], compound: true, level: 'intermedio', anim: A.bentRow({ impl: 'bar' }), hl: ['biceps'] }),
  mk({ id: 'remo_polea_cerrado', name: 'Remo en polea con agarre cerrado', group: 'espalda', pattern: 'rowSeated', primary: [...DORS, 'Romboides'], secondary: ['Bíceps'], equip: ['cable_row'], compound: true, level: 'principiante', anim: A.seatedRow(), hl: ['biceps'] }),
  mk({ id: 'remo_un_brazo_polea', name: 'Remo a un brazo en polea', group: 'espalda', pattern: 'rowSeated', primary: DORS, secondary: ['Romboides', 'Bíceps', 'Core'], equip: ['cable'], compound: true, level: 'intermedio', anim: A.seatedRow(), hl: ['biceps'] }),
  mk({ id: 'remo_incl_manc', name: 'Remo con mancuernas, pecho apoyado', group: 'espalda', pattern: 'rowBent', primary: ['Dorsal ancho', 'Romboides', 'Trapecio'], secondary: ['Bíceps'], equip: ['dumbbells', 'incline_bench'], compound: true, level: 'principiante', anim: A.bentRow({ impl: 'db', support: true }), hl: ['biceps'], tip: 'El apoyo en el pecho protege la zona lumbar y elimina el impulso.' }),
  mk({ id: 'pm_sumo', name: 'Peso muerto sumo', group: 'espalda', pattern: 'hinge', primary: ['Glúteos', 'Aductores', 'Cuádriceps'], secondary: ['Erectores', 'Isquiotibiales'], equip: ['barbell'], compound: true, level: 'avanzado', anim: A.hinge({ mode: 'deadlift' }), hl: ['gluteos', 'isquios'], tip: 'Pies más anchos y puntas hacia fuera: el torso queda más vertical que en el convencional.' }),
  mk({ id: 'buenos_dias', name: 'Buenos días con barra', group: 'isquios', pattern: 'hinge', primary: ['Isquiotibiales', 'Glúteos', 'Erectores'], secondary: [], equip: ['barbell', 'rack'], compound: true, level: 'avanzado', anim: A.hinge({ mode: 'gm' }), hl: ['gluteos', 'espalda'] }),

  // ───── Hombros ─────
  mk({ id: 'ohp_barra', name: 'Press militar con barra de pie', group: 'hombros', pattern: 'ohp', primary: ['Deltoides anterior y lateral'], secondary: [TRI, 'Core'], equip: ['barbell', 'rack'], compound: true, level: 'intermedio', anim: A.overheadPress({ impl: 'bar' }), hl: ['triceps'], tip: 'Mete la cabeza «por la ventana» al subir la barra, sin arquear la espalda.' }),
  mk({ id: 'ohp_sentado_barra', name: 'Press militar sentado con barra', group: 'hombros', pattern: 'ohp', primary: ['Deltoides anterior y lateral'], secondary: [TRI], equip: ['barbell', 'rack'], compound: true, level: 'intermedio', anim: A.overheadPress({ impl: 'bar', seated: true }), hl: ['triceps'] }),
  mk({ id: 'press_hombro_sentado', name: 'Press de hombros sentado con mancuernas', group: 'hombros', pattern: 'ohp', primary: ['Deltoides anterior y lateral'], secondary: [TRI], equip: ['dumbbells', 'incline_bench'], compound: true, level: 'principiante', anim: A.overheadPress({ impl: 'db', seated: true }), hl: ['triceps'] }),
  mk({ id: 'arnold', name: 'Press Arnold', group: 'hombros', pattern: 'ohp', primary: ['Deltoides anterior y lateral'], secondary: [TRI], equip: ['dumbbells', 'incline_bench'], compound: true, level: 'intermedio', anim: A.overheadPress({ impl: 'db', seated: true }), hl: ['triceps'], tip: 'Gira las palmas durante la subida: más recorrido para el deltoides.' }),
  mk({ id: 'elev_frontal_manc', name: 'Elevaciones frontales con mancuernas', group: 'hombros', pattern: 'frontRaise', primary: DELT, secondary: ['Pectoral superior'], equip: ['dumbbells'], compound: false, level: 'principiante', anim: A.frontRaise({ impl: 'db' }) }),
  mk({ id: 'elev_frontal_barra', name: 'Elevación frontal con barra', group: 'hombros', pattern: 'frontRaise', primary: DELT, secondary: ['Pectoral superior'], equip: ['barbell'], compound: false, level: 'principiante', anim: A.frontRaise({ impl: 'bar' }) }),
  mk({ id: 'pajaros_manc', name: 'Pájaros con mancuernas', group: 'hombros', pattern: 'lateral', primary: ['Deltoides posterior'], secondary: ['Romboides', 'Trapecio medio'], equip: ['dumbbells'], compound: false, level: 'intermedio', anim: A.lateral({ mode: 'rear' }), tip: 'Inclina el torso casi paralelo al suelo y lleva los codos hacia los lados.' }),

  // ───── Bíceps ─────
  mk({ id: 'curl_alterno', name: 'Curl alterno con mancuernas', group: 'biceps', pattern: 'curl', primary: ['Bíceps braquial'], secondary: ['Braquial'], equip: ['dumbbells'], compound: false, level: 'principiante', anim: A.curl({ impl: 'db' }) }),
  mk({ id: 'curl_concentrado', name: 'Curl concentrado', group: 'biceps', pattern: 'curl', primary: ['Bíceps braquial'], secondary: ['Braquial'], equip: ['dumbbells', 'flat_bench'], compound: false, level: 'principiante', anim: A.curl({ impl: 'db', mode: 'preacher' }) }),
  mk({ id: 'curl_incl', name: 'Curl en banco inclinado', group: 'biceps', pattern: 'curl', primary: ['Bíceps braquial (cabeza larga)'], secondary: ['Braquial'], equip: ['dumbbells', 'incline_bench'], compound: false, level: 'intermedio', anim: A.curl({ impl: 'db' }), tip: 'Con el brazo detrás del cuerpo el bíceps queda más estirado.' }),
  mk({ id: 'curl_martillo_cuerda', name: 'Curl martillo con cuerda en polea', group: 'biceps', pattern: 'curl', primary: ['Braquial', 'Braquiorradial'], secondary: ['Bíceps braquial'], equip: ['cable'], compound: false, level: 'principiante', anim: A.curl({ impl: 'none', mode: 'cable' }) }),
  mk({ id: 'curl_predicador_manc', name: 'Curl predicador con mancuerna', group: 'biceps', pattern: 'curl', primary: ['Bíceps braquial'], secondary: ['Braquial'], equip: ['preacher', 'dumbbells'], compound: false, level: 'intermedio', anim: A.curl({ impl: 'db', mode: 'preacher' }) }),
  mk({ id: 'curl_inverso', name: 'Curl inverso con barra', group: 'biceps', pattern: 'curl', primary: ['Braquiorradial', 'Braquial'], secondary: ['Antebrazo'], equip: ['ezbar'], compound: false, level: 'intermedio', anim: A.curl({ impl: 'bar' }) }),

  // ───── Tríceps ─────
  mk({ id: 'pushdown_cuerda', name: 'Pushdown con cuerda', group: 'triceps', pattern: 'tricepsExt', primary: [TRI], secondary: [], equip: ['cable'], compound: false, level: 'principiante', anim: A.triceps({ mode: 'pushdown' }), tip: 'Separa las manos al final para acortar más el tríceps.' }),
  mk({ id: 'pushdown_inverso', name: 'Pushdown con agarre inverso', group: 'triceps', pattern: 'tricepsExt', primary: [TRI + ' (cabeza medial)'], secondary: ['Antebrazo'], equip: ['cable'], compound: false, level: 'intermedio', anim: A.triceps({ mode: 'pushdown' }) }),
  mk({ id: 'ext_cabeza_cuerda', name: 'Extensión sobre la cabeza con cuerda', group: 'triceps', pattern: 'tricepsExt', primary: [TRI + ' (cabeza larga)'], secondary: [], equip: ['cable'], compound: false, level: 'intermedio', anim: A.triceps({ mode: 'overhead', impl: 'none' }), tip: 'Con el brazo sobre la cabeza la cabeza larga queda más estirada.' }),
  mk({ id: 'frances_manc', name: 'Press francés con mancuernas', group: 'triceps', pattern: 'tricepsExt', primary: [TRI + ' (cabeza larga)'], secondary: [], equip: ['dumbbells', 'flat_bench'], compound: false, level: 'intermedio', anim: A.triceps({ mode: 'skull', impl: 'db' }) }),
  mk({ id: 'ext_una_mano_polea', name: 'Extensión de tríceps a una mano en polea', group: 'triceps', pattern: 'tricepsExt', primary: [TRI], secondary: [], equip: ['cable'], compound: false, level: 'intermedio', anim: A.triceps({ mode: 'pushdown' }) }),

  // ───── Cuádriceps ─────
  mk({ id: 'sentadilla_frontal', name: 'Sentadilla frontal', group: 'cuadriceps', pattern: 'squat', primary: ['Cuádriceps'], secondary: ['Glúteos', 'Core', 'Erectores'], equip: ['barbell', 'rack'], compound: true, level: 'avanzado', anim: A.squat({ mode: 'front' }), hl: ['gluteos'], tip: 'Codos altos para mantener la barra sobre los hombros y el torso erguido.' }),
  mk({ id: 'sentadilla_pausa', name: 'Sentadilla con pausa', group: 'cuadriceps', pattern: 'squat', primary: ['Cuádriceps', 'Glúteos'], secondary: ['Core'], equip: ['barbell', 'rack'], compound: true, level: 'intermedio', anim: A.squat({ mode: 'back' }), hl: ['gluteos'], tip: 'Pausa de 2 s abajo, sin relajar: ideal para ganar control y fuerza fuera del rebote.' }),
  mk({ id: 'zancada_atras', name: 'Zancada hacia atrás', group: 'cuadriceps', pattern: 'lunge', primary: ['Cuádriceps', 'Glúteos'], secondary: ['Isquiotibiales', 'Core'], equip: [], compound: true, level: 'principiante', anim: A.lunge(), hl: ['gluteos'], tip: 'Suele ser más amable con la rodilla que la zancada hacia delante.' }),
  mk({ id: 'zancada_manc', name: 'Zancadas con mancuernas', group: 'cuadriceps', pattern: 'lunge', primary: ['Cuádriceps', 'Glúteos'], secondary: ['Isquiotibiales', 'Core'], equip: ['dumbbells'], compound: true, level: 'intermedio', anim: A.lunge({ impl: 'db' }), hl: ['gluteos'] }),
  mk({ id: 'zancada_barra', name: 'Zancadas con barra', group: 'cuadriceps', pattern: 'lunge', primary: ['Cuádriceps', 'Glúteos'], secondary: ['Core'], equip: ['barbell', 'rack'], compound: true, level: 'avanzado', anim: A.lunge({ impl: 'bar' }), hl: ['gluteos'] }),
  mk({ id: 'prensa_pies_bajos', name: 'Prensa de piernas con pies bajos', group: 'cuadriceps', pattern: 'legPress', primary: ['Cuádriceps'], secondary: ['Glúteos'], equip: ['leg_press'], compound: true, level: 'principiante', anim: A.legPress(), hl: ['gluteos'] }),
  mk({ id: 'prensa_una_pierna', name: 'Prensa a una pierna', group: 'cuadriceps', pattern: 'legPress', primary: ['Cuádriceps', 'Glúteos'], secondary: ['Isquiotibiales'], equip: ['leg_press'], compound: true, level: 'intermedio', anim: A.legPress(), hl: ['gluteos'] }),
  mk({ id: 'goblet_kb', name: 'Sentadilla goblet con kettlebell', group: 'cuadriceps', pattern: 'squat', primary: ['Cuádriceps', 'Glúteos'], secondary: ['Core'], equip: ['kettlebell'], compound: true, level: 'principiante', anim: A.squat({ mode: 'goblet' }), hl: ['gluteos'] }),
  mk({ id: 'sumo_manc', name: 'Sentadilla sumo con mancuerna', group: 'gluteos', pattern: 'squat', primary: ['Glúteos', 'Aductores'], secondary: ['Cuádriceps'], equip: ['dumbbells'], compound: true, level: 'principiante', anim: A.squat({ mode: 'goblet' }), hl: ['cuadriceps'], tip: 'Pies bien abiertos y puntas hacia fuera: más trabajo de aductores y glúteo.' }),

  // ───── Isquios / glúteos ─────
  mk({ id: 'pdr_manc', name: 'Peso muerto rumano con mancuernas', group: 'isquios', pattern: 'hinge', primary: ['Isquiotibiales', 'Glúteos'], secondary: ['Erectores'], equip: ['dumbbells'], compound: true, level: 'principiante', anim: A.hinge({ mode: 'rdl', impl: 'db' }), hl: ['gluteos'] }),
  mk({ id: 'pdr_smith', name: 'Peso muerto rumano en Smith', group: 'isquios', pattern: 'hinge', primary: ['Isquiotibiales', 'Glúteos'], secondary: ['Erectores'], equip: ['smith'], compound: true, level: 'principiante', anim: A.hinge({ mode: 'rdl' }), hl: ['gluteos'] }),
  mk({ id: 'pm_una_pierna_manc', name: 'Peso muerto a una pierna con mancuerna', group: 'isquios', pattern: 'hinge', primary: ['Isquiotibiales', 'Glúteos'], secondary: ['Core', 'Estabilizadores'], equip: ['dumbbells'], compound: true, level: 'intermedio', anim: A.hinge({ mode: 'single' }), hl: ['gluteos'] }),
  mk({ id: 'hip_thrust_una', name: 'Hip thrust a una pierna', group: 'gluteos', pattern: 'hipThrust', primary: ['Glúteo mayor'], secondary: ['Isquiotibiales', 'Core'], equip: ['flat_bench'], compound: true, level: 'intermedio', anim: A.hipThrust({ bench: true }) }),
  mk({ id: 'hip_thrust_manc', name: 'Hip thrust con mancuerna', group: 'gluteos', pattern: 'hipThrust', primary: ['Glúteo mayor'], secondary: ['Isquiotibiales'], equip: ['dumbbells', 'flat_bench'], compound: true, level: 'principiante', anim: A.hipThrust({ bench: true, impl: 'db' }) }),
  mk({ id: 'puente_banda', name: 'Puente de glúteos con banda', group: 'gluteos', pattern: 'hipThrust', primary: ['Glúteo mayor', 'Glúteo medio'], secondary: ['Isquiotibiales'], equip: ['bands'], compound: false, level: 'principiante', anim: A.hipThrust({ bench: false }), tip: 'Empuja las rodillas hacia afuera contra la banda para activar el glúteo medio.' }),
  mk({ id: 'patada_polea', name: 'Patada de glúteo en polea', group: 'gluteos', pattern: 'kick', primary: ['Glúteo mayor'], secondary: ['Isquiotibiales'], equip: ['cable'], compound: false, level: 'principiante', anim: A.kickback() }),

  // ───── Gemelos ─────
  mk({ id: 'gemelos_smith', name: 'Elevación de talones en Smith', group: 'gemelos', pattern: 'calf', primary: ['Gastrocnemio'], secondary: ['Sóleo'], equip: ['smith'], compound: false, level: 'principiante', anim: A.calf({ machine: true }) }),
  mk({ id: 'gemelos_manc', name: 'Elevación de talones con mancuerna', group: 'gemelos', pattern: 'calf', primary: ['Gastrocnemio'], secondary: ['Sóleo'], equip: ['dumbbells'], compound: false, level: 'principiante', anim: A.calfLoaded('db') }),
  mk({ id: 'gemelos_prensa', name: 'Elevación de talones en prensa', group: 'gemelos', pattern: 'calf', primary: ['Gastrocnemio'], secondary: ['Sóleo'], equip: ['leg_press'], compound: false, level: 'principiante', anim: A.calf({}), tip: 'Apoya solo la punta de los pies en la plataforma y no bloquees las rodillas.' }),
  mk({ id: 'gemelos_sentado_manc', name: 'Elevación de talones sentado con mancuerna', group: 'gemelos', pattern: 'calf', primary: ['Sóleo'], secondary: ['Gastrocnemio'], equip: ['dumbbells', 'flat_bench'], compound: false, level: 'principiante', anim: A.calf({ seated: true }) }),

  // ───── Core ─────
  mk({ id: 'crunch_suelo', name: 'Crunch en el suelo', group: 'abdomen', pattern: 'crunch', primary: ['Recto abdominal'], secondary: ['Oblicuos'], equip: [], compound: false, level: 'principiante', anim: A.crunch({ mode: 'floor' }), p: 5 }),
  mk({ id: 'elev_piernas_silla', name: 'Elevación de piernas en silla romana', group: 'abdomen', pattern: 'crunch', primary: ['Recto abdominal inferior', 'Flexores de cadera'], secondary: ['Antebrazos'], equip: ['captain_chair'], compound: false, level: 'intermedio', anim: A.crunch({ mode: 'legraise' }), tip: 'Enrolla la pelvis hacia las costillas: ahí está el trabajo de abdomen.' }),
  mk({ id: 'elev_rodillas_colgado', name: 'Elevación de rodillas colgado', group: 'abdomen', pattern: 'crunch', primary: ['Recto abdominal inferior', 'Flexores de cadera'], secondary: ['Antebrazos', 'Dorsal'], equip: ['pullup_bar'], compound: false, level: 'principiante', anim: A.crunch({ mode: 'legraise' }) }),
];

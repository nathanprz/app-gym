/** Explicación en lenguaje sencillo, por tipo de movimiento. ab = primer movimiento de la animación; ba = el de vuelta. */
export type Simple = { pos: string; ab: string; ba: string };

export const SIMPLE: Record<string, Simple> = {
  press: { pos: 'Apoya bien la espalda y la cabeza. Pon los pies firmes en el suelo. Agarra el peso con las manos, un poco más separadas que los hombros.', ab: 'Baja el peso despacio hasta casi tocar el pecho.', ba: 'Empuja hacia arriba hasta estirar los brazos.' },
  fly: { pos: 'Siéntate o acuéstate con la espalda apoyada. Dobla un poquito los codos y no los cambies durante todo el movimiento.', ab: 'Junta las manos delante del pecho, como un abrazo.', ba: 'Abre los brazos despacio hasta sentir que se estira el pecho.' },
  pushup: { pos: 'Apoya las manos en el suelo, justo debajo de los hombros. Estira las piernas: el cuerpo recto como una tabla.', ab: 'Baja el pecho hacia el suelo.', ba: 'Empuja el suelo para subir.' },
  pulldown: { pos: 'Siéntate y fija los muslos bajo el rodillo. Agarra la barra con las manos más separadas que los hombros y saca el pecho.', ab: 'Baja la barra hasta el pecho, llevando los codos hacia abajo.', ba: 'Sube la barra despacio hasta estirar los brazos.' },
  pullup: { pos: 'Cuélgate de la barra con las manos un poco más separadas que los hombros.', ab: 'Sube hasta que la barbilla pase la barra.', ba: 'Baja despacio hasta estirar los brazos.' },
  rowSeated: { pos: 'Siéntate con la espalda recta y las rodillas un poco dobladas. Agarra el mango con los brazos estirados.', ab: 'Jala el mango hacia tu abdomen, juntando los omóplatos.', ba: 'Estira los brazos despacio, sin encorvarte.' },
  rowBent: { pos: 'Pies separados como la cadera y rodillas un poco dobladas. Inclina el cuerpo hacia delante con la espalda recta.', ab: 'Lleva el peso hacia tu abdomen, subiendo los codos.', ba: 'Baja el peso despacio.' },
  hinge: { pos: 'De pie, con los pies separados como la cadera y el peso cerca de tus piernas. Rodillas un poco dobladas.', ab: 'Lleva la cadera hacia atrás y baja el cuerpo con la espalda recta.', ba: 'Sube empujando el suelo con los pies y aprieta los glúteos.' },
  ohp: { pos: 'Siéntate o párate con la espalda recta. El peso a la altura de los hombros y el abdomen apretado.', ab: 'Empuja el peso hacia arriba hasta estirar los brazos.', ba: 'Baja el peso despacio hasta los hombros.' },
  lateral: { pos: 'De pie, con un peso en cada mano a los costados. Dobla un poquito los codos.', ab: 'Sube los brazos hacia los lados, hasta la altura de los hombros.', ba: 'Baja despacio, sin dejarlos caer.' },
  frontRaise: { pos: 'De pie, con el peso delante de los muslos y los brazos casi estirados.', ab: 'Sube los brazos al frente hasta la altura de los hombros.', ba: 'Baja despacio.' },
  curl: { pos: 'Con la espalda recta y los codos pegados a las costillas. Las palmas miran hacia arriba.', ab: 'Sube el peso doblando solo los codos.', ba: 'Baja despacio hasta casi estirar el brazo.' },
  triPush: { pos: 'De pie frente a la polea, con los codos pegados a tu cuerpo y las manos en el agarre.', ab: 'Estira los codos hacia abajo, sin moverlos de sitio.', ba: 'Sube despacio hasta que los antebrazos queden horizontales.' },
  triLower: { pos: 'Sube el peso con los brazos estirados. Los codos apuntan al techo y no se mueven.', ab: 'Baja el peso doblando solo los codos.', ba: 'Estira los brazos para volver arriba.' },
  squat: { pos: 'Pies separados como los hombros, puntas un poco hacia fuera. Pecho arriba y mirada al frente.', ab: 'Baja como si te sentaras en una silla, con la espalda recta.', ba: 'Sube empujando el suelo con todo el pie.' },
  lunge: { pos: 'Con un paso largo hacia delante o atrás. Espalda recta y mirada al frente.', ab: 'Baja hasta que la rodilla de atrás casi toque el suelo.', ba: 'Sube empujando con la pierna de adelante.' },
  legPress: { pos: 'Siéntate con la espalda y la cadera pegadas al asiento. Pies en la plataforma, separados como los hombros.', ab: 'Baja la plataforma doblando las rodillas.', ba: 'Empuja hasta casi estirar las piernas, sin bloquear las rodillas.' },
  legExt: { pos: 'Siéntate con la espalda apoyada y el rodillo sobre los tobillos.', ab: 'Estira las rodillas hasta levantar las piernas.', ba: 'Baja despacio.' },
  legCurl: { pos: 'Coloca el rodillo justo sobre los tobillos y la cadera pegada.', ab: 'Dobla las rodillas, llevando los talones hacia ti.', ba: 'Estira las piernas despacio.' },
  hipThrust: { pos: 'Apoya la parte alta de la espalda en el banco (o en el suelo). Pies firmes y rodillas dobladas.', ab: 'Sube la cadera apretando los glúteos, hasta que el cuerpo quede recto.', ba: 'Baja la cadera despacio.' },
  calf: { pos: 'Apoya la punta de los pies en el borde de un escalón o plataforma. Cuerpo recto.', ab: 'Sube sobre las puntas de los pies, lo más alto que puedas.', ba: 'Baja despacio estirando bien los talones.' },
  crunch: { pos: 'Acuéstate o siéntate con la espalda apoyada y el abdomen activo.', ab: 'Enrolla el tronco, acercando las costillas a la cadera.', ba: 'Vuelve despacio sin soltar el abdomen.' },
  legRaise: { pos: 'Cuélgate o apóyate con los antebrazos, con el cuerpo recto.', ab: 'Sube las rodillas hacia el pecho.', ba: 'Baja las piernas despacio, sin balancearte.' },
  kick: { pos: 'Apóyate bien, con el abdomen apretado y la espalda recta.', ab: 'Lleva la pierna hacia atrás, sin arquear la espalda.', ba: 'Vuelve despacio.' },
  dip: { pos: 'Sostén tu cuerpo con los brazos estirados y los hombros lejos de las orejas.', ab: 'Baja doblando los codos, sin pasar de 90 grados.', ba: 'Empuja para subir hasta estirar los brazos.' },
  backExt: { pos: 'Apoya la cadera en el cojín y fija los tobillos bajo los rodillos.', ab: 'Sube el tronco hasta quedar recto como una tabla.', ba: 'Baja despacio con la espalda recta.' },
  plank: { pos: 'Apoya los antebrazos y la punta de los pies. Cuerpo recto de la cabeza a los talones.', ab: 'Mantén la posición, apretando abdomen y glúteos.', ba: 'Respira normal, sin dejar caer la cadera.' },
  facePull: { pos: 'De pie frente a la polea, a la altura de la cara. Agarra la cuerda con las dos manos.', ab: 'Jala hacia tu cara, abriendo los codos hacia los lados.', ba: 'Estira los brazos despacio.' },
  superman: { pos: 'Acuéstate boca abajo con los brazos estirados al frente.', ab: 'Levanta a la vez pecho, brazos y piernas.', ba: 'Baja despacio.' },
  abduct: { pos: 'Siéntate con la espalda apoyada y los pies en los apoyos.', ab: 'Abre las piernas.', ba: 'Ciérralas despacio.' },
  adduct: { pos: 'Siéntate con la espalda apoyada y las piernas abiertas.', ab: 'Junta las piernas.', ba: 'Ábrelas despacio.' },
  pullapart: { pos: 'De pie, con la banda tensa y los brazos estirados al frente.', ab: 'Separa las manos, abriendo los brazos.', ba: 'Junta las manos despacio.' },
};

export const BREATH = 'Respira así: suelta el aire cuando haces el esfuerzo y toma aire cuando vuelves.';

/** Tipo de movimiento de los ejercicios con texto propio (los nuevos lo traen en su definición). */
export const PATTERN_OF_ID: Record<string, string> = {
  press_banca: 'press', press_mancuernas: 'press', press_inclinado: 'press', press_pecho_maq: 'press', press_incl_maq: 'press', press_banca_smith: 'press',
  pec_deck: 'fly', cruce_poleas: 'fly', flexiones: 'pushup', flexiones_diamante: 'pushup', pica: 'pushup', fondos: 'dip', fondos_banco: 'dip',
  jalon_pecho: 'pulldown', dominadas: 'pullup', dominadas_asist: 'pullup', remo_polea: 'rowSeated', remo_maquina: 'rowSeated', remo_banda: 'rowSeated',
  remo_barra: 'rowBent', remo_mancuerna: 'rowBent', remo_t: 'rowBent', remo_trx: 'rowBent', peso_muerto: 'hinge', peso_muerto_rumano: 'hinge', peso_muerto_hex: 'hinge', swing_kb: 'hinge', pm_una_pierna: 'hinge',
  face_pull: 'facePull', press_militar_manc: 'ohp', press_hombro_maq: 'ohp', press_hombro_smith: 'ohp', landmine_press: 'ohp',
  elev_laterales: 'lateral', elev_laterales_polea: 'lateral', elev_lat_maq: 'lateral', pajaros_maquina: 'lateral', pull_apart_banda: 'pullapart',
  curl_barra: 'curl', curl_mancuernas: 'curl', curl_martillo: 'curl', curl_predicador: 'curl', curl_polea: 'curl', curl_maq: 'curl', curl_banda: 'curl',
  pushdown: 'triPush', tri_banda: 'triPush', press_frances: 'triLower', ext_cabeza: 'triLower', tri_maq: 'triLower',
  sentadilla: 'squat', sentadilla_goblet: 'squat', sentadilla_smith: 'squat', sentadilla_corporal: 'squat', hack: 'squat', zancadas: 'lunge', sentadilla_bulgara: 'lunge',
  prensa: 'legPress', ext_cuadriceps: 'legExt', curl_femoral: 'legCurl', curl_femoral_sentado: 'legCurl',
  hip_thrust: 'hipThrust', hip_thrust_maq: 'hipThrust', puente_gluteos: 'hipThrust', patada_gluteo: 'kick', abductores: 'abduct', aductores: 'adduct',
  hiperextensiones: 'backExt', superman: 'superman', gemelos_pie: 'calf', gemelos_sentado: 'calf', gemelos_corporal: 'calf',
  plancha: 'plank', crunch_maquina: 'crunch', crunch_polea: 'crunch', elev_piernas: 'legRaise',
};

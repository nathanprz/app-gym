/** Información de cada máquina/equipo: ilustración (a través de un ejercicio representativo), descripción y uso. */
export type MachineInfo = { ex?: string; icon?: string; desc: string; uso: string[]; ojo?: string };

export const MACHINES: Record<string, MachineInfo> = {
  // Peso libre
  barbell: { ex: 'press_banca', desc: 'Barra recta (normalmente de 20 kg) a la que se añaden discos. La base de la mayoría de los ejercicios con peso libre.', uso: ['Carga los discos igual en ambos lados y ponles los seguros.', 'Empieza con la barra sola o con poco peso para aprender la técnica.', 'En ejercicios donde la barra puede caer sobre ti, usa un soporte con seguros o un compañero.'], ojo: 'Nunca cargues un solo lado: la barra se vuelca.' },
  ezbar: { ex: 'curl_barra', desc: 'Barra con curvas que permite agarrar con las muñecas más cómodas. Ideal para curl de bíceps y press francés.', uso: ['Agarra en las curvas, con las manos al ancho de los hombros.', 'Mantén los codos pegados al cuerpo en el curl.', 'Elige un peso que puedas controlar sin balancearte.'] },
  dumbbells: { ex: 'press_mancuernas', desc: 'Pesas individuales, una por mano. Permiten más rango de movimiento y trabajar cada lado por separado.', uso: ['Elige el mismo peso en ambas manos y comprueba que el agarre esté firme.', 'Al terminar, deja las mancuernas en el suelo con control, no las tires.', 'Para press en banco, súbelas a posición apoyándolas en los muslos.'] },
  kettlebell: { ex: 'swing_kb', desc: 'Pesa rusa: una bola con asa. Perfecta para balanceos, sentadillas goblet y ejercicios de cadera.', uso: ['Sujeta el asa con las dos manos para el swing o contra el pecho para la goblet.', 'Aprende primero la bisagra de cadera sin peso.', 'Mantén la espalda recta durante todo el movimiento.'] },
  trapbar: { ex: 'peso_muerto_hex', desc: 'Barra en forma de hexágono dentro de la que te colocas. Reparte la carga y es más fácil de aprender que el peso muerto con barra recta.', uso: ['Colócate en el centro con los pies al ancho de la cadera.', 'Agarra las asas con los brazos rectos y el pecho alto.', 'Empuja el suelo con las piernas y extiende la cadera para subir.'] },
  landmine: { ex: 'landmine_press', desc: 'Una barra anclada por un extremo en una base o esquina que pivota. Permite presses y remos con un recorrido en arco, muy cómodo para el hombro.', uso: ['Coloca el extremo libre cargado con discos a la altura del hombro.', 'Empuja hacia arriba y adelante siguiendo el arco de la barra.', 'Mantén el abdomen firme y las costillas abajo.'] },
  // Bancos y estructuras
  flat_bench: { ex: 'press_banca', desc: 'Banco horizontal. Sirve para press, aperturas, remos a una mano, hip thrust y más.', uso: ['Túmbate con los ojos bajo la barra y los pies firmes en el suelo.', 'Mantén la cabeza, la espalda y los glúteos apoyados.', 'Para press pesado, usa soportes de seguridad.'] },
  incline_bench: { ex: 'press_inclinado', desc: 'Banco con respaldo ajustable (unos 30–45°) para trabajar la parte alta del pecho y los hombros.', uso: ['Ajusta el respaldo a 30° para pecho; más alto se vuelve press de hombros.', 'Apoya bien la espalda y la cabeza.', 'Sube las mancuernas ayudándote con los muslos.'] },
  rack: { ex: 'sentadilla', desc: 'Jaula o soportes con barras de seguridad ajustables. Imprescindible para sentadilla y press con barra de forma segura.', uso: ['Coloca la barra a la altura del pecho o los hombros según el ejercicio.', 'Ajusta las barras de seguridad un poco por debajo del punto más bajo del movimiento.', 'Da uno o dos pasos atrás con la barra antes de empezar.'], ojo: 'Si pierdes la repetición, baja la barra a los seguros; no te quedes atrapado.' },
  smith: { ex: 'sentadilla_smith', desc: 'Barra guiada por rieles verticales con ganchos para soltarla en cualquier punto. Más estable; útil para entrenar cerca del fallo.', uso: ['Coloca la barra a la altura adecuada y gira las muñecas para soltarla.', 'En sentadilla, adelanta los pies un poco respecto a la barra.', 'Para terminar, gira la muñeca de nuevo para enganchar la barra.'] },
  pullup_bar: { ex: 'dominadas', desc: 'Barra fija en alto para dominadas y elevaciones de piernas colgado.', uso: ['Agarra la barra algo más ancha que los hombros.', 'Activa las escápulas antes de tirar.', 'Baja controlado hasta extender los brazos.'] },
  dip_station: { ex: 'fondos', desc: 'Dos barras paralelas para fondos de tríceps y pecho.', uso: ['Sostén tu cuerpo con los brazos extendidos y los hombros alejados de las orejas.', 'Baja hasta unos 90° de codo, con el torso algo inclinado para trabajar más pecho.', 'Empuja hasta extender sin bloquear de golpe.'] },
  preacher: { ex: 'curl_predicador', desc: 'Banco con un apoyo inclinado para los brazos. Evita el balanceo en el curl de bíceps.', uso: ['Siéntate con las axilas contra el borde de la almohadilla.', 'Apoya la parte trasera de los brazos en la almohadilla.', 'No bajes en caída libre abajo: controla la extensión.'] },
  back_ext: { ex: 'hiperextensiones', desc: 'Banco con cojín para las caderas y apoyo para los tobillos. Trabaja espalda baja, glúteos e isquios.', uso: ['Apoya las caderas en el cojín, con los tobillos bajo los rodillos.', 'Baja el torso con la espalda neutra.', 'Sube hasta alinear el cuerpo; no te pases hacia atrás.'] },
  // Máquinas de pecho y hombro
  chest_press: { ex: 'press_pecho_maq', desc: 'Máquina sentada con asas para empujar hacia delante. Trabaja pecho, hombros y tríceps con recorrido guiado.', uso: ['Ajusta el asiento para que las asas queden a la altura de la mitad del pecho.', 'Apoya la espalda y empuja hasta casi extender los codos.', 'Vuelve despacio hasta sentir estiramiento en el pecho.'] },
  incline_press_m: { ex: 'press_incl_maq', desc: 'Como el press de pecho, pero con el recorrido inclinado hacia arriba para la parte alta del pecho.', uso: ['Ajusta el asiento para que las asas queden a la altura de la parte alta del pecho.', 'Empuja hacia arriba y delante sin despegar la espalda.', 'Baja lento.'] },
  pec_deck: { ex: 'pec_deck', desc: 'Máquina «mariposa»: llevas los brazos en arco hasta juntarlos delante del pecho.', uso: ['Ajusta el asiento: los codos a la altura del pecho.', 'Con los antebrazos en las almohadillas, junta los brazos delante.', 'Vuelve lento, sin ir más atrás de la línea del torso.'] },
  shoulder_press: { ex: 'press_hombro_maq', desc: 'Máquina sentada para empujar por encima de la cabeza. Hombros y tríceps.', uso: ['Ajusta el asiento para que las asas queden a la altura de los hombros.', 'Empuja hacia arriba sin arquear la espalda.', 'Baja hasta la altura de las orejas.'] },
  lateral_raise_m: { ex: 'elev_lat_maq', desc: 'Máquina para elevar los brazos hacia los lados con resistencia continua. Aísla el deltoides lateral.', uso: ['Ajusta el asiento para que el eje de giro quede a la altura de los hombros.', 'Eleva los brazos hasta la altura de los hombros.', 'Baja lento sin soltar la tensión.'] },
  rear_delt_m: { ex: 'pajaros_maquina', desc: 'Máquina para abrir los brazos hacia atrás. Trabaja la parte trasera del hombro y la espalda alta. Suele ser la misma máquina que el pec deck usada de frente.', uso: ['Siéntate de frente al respaldo con el pecho apoyado.', 'Abre los brazos hacia atrás llevando los codos a los lados.', 'Aprieta un instante y vuelve lento.'] },
  // Espalda y brazos
  lat_pulldown: { ex: 'jalon_pecho', desc: 'Polea alta con barra y un rodillo para fijar los muslos. Trabaja el dorsal.', uso: ['Ajusta el rodillo sobre los muslos y agarra la barra algo más ancha que los hombros.', 'Inclínate un poco atrás y baja la barra a la parte alta del pecho.', 'Sube lento hasta estirar los dorsales.'] },
  seated_row: { ex: 'remo_maquina', desc: 'Máquina sentada con apoyo en el pecho para remar con la espalda sin impulso.', uso: ['Ajusta el asiento y apoya el pecho en la almohadilla.', 'Tira llevando los codos hacia atrás.', 'Junta las escápulas y vuelve lento.'] },
  tbar_row: { ex: 'remo_t', desc: 'Máquina o barra anclada para remar con el torso inclinado o apoyado.', uso: ['Apoya el pecho (o inclínate con espalda neutra) y agarra las asas.', 'Tira llevando los codos hacia atrás y arriba.', 'Baja controlado.'] },
  assisted_pullup: { ex: 'dominadas_asist', desc: 'Máquina con contrapeso que te ayuda a subir. Cuanto más contrapeso, más ayuda.', uso: ['Elige el contrapeso: empieza con el que te permita 6–10 repeticiones.', 'Apoya las rodillas en la plataforma y agarra la barra.', 'Baja el contrapeso poco a poco cada semana.'] },
  biceps_m: { ex: 'curl_maq', desc: 'Máquina de curl con apoyo para los brazos. Aísla el bíceps sin balanceo.', uso: ['Ajusta el asiento para que los codos queden alineados con el eje.', 'Flexiona los codos hasta la contracción.', 'Baja lento hasta casi extender.'] },
  triceps_m: { ex: 'tri_maq', desc: 'Máquina sentada para extender los codos empujando hacia abajo. Aísla el tríceps.', uso: ['Ajusta el asiento y apoya la espalda.', 'Empuja hacia abajo hasta extender los codos.', 'Sube lento hasta sentir estiramiento.'] },
  // Poleas
  cable: { ex: 'cruce_poleas', desc: 'Torre con poleas ajustables en altura y varios agarres (cuerda, barra, asas). Muy versátil: sirve para casi cualquier músculo.', uso: ['Elige la altura de la polea y el agarre que necesites.', 'Selecciona el peso moviendo el pin en la pila.', 'Da un paso atrás para que el cable tenga tensión desde el inicio.'] },
  cable_row: { ex: 'remo_polea', desc: 'Polea baja con asa en V para remar sentado.', uso: ['Siéntate con las rodillas ligeramente flexionadas.', 'Tira del asa hacia el abdomen con los codos pegados.', 'Estira los brazos despacio sin redondear la espalda.'] },
  // Piernas y glúteos
  leg_press: { ex: 'prensa', desc: 'Máquina donde empujas una plataforma con los pies, sentado o reclinado. Cuádriceps y glúteos con la espalda apoyada.', uso: ['Coloca los pies al ancho de los hombros en el centro de la plataforma.', 'Baja controlado sin que la cadera se despegue del asiento.', 'Empuja hasta casi extender las rodillas, sin bloquearlas.'], ojo: 'Nunca bloquees las rodillas ni pongas las manos sobre ellas para empujar.' },
  hack: { ex: 'hack', desc: 'Sentadilla guiada con un carro inclinado, un respaldo y hombreras. Muy cómoda para el cuádriceps.', uso: ['Apoya la espalda y los hombros, con los pies a media altura de la plataforma.', 'Libera los seguros y baja controlado por debajo de 90° de rodilla.', 'Empuja y, al terminar, vuelve a poner los seguros.'] },
  leg_ext: { ex: 'ext_cuadriceps', desc: 'Máquina sentada para extender las rodillas. Aísla el cuádriceps.', uso: ['Ajusta el respaldo para que las rodillas queden alineadas con el eje.', 'Extiende las rodillas hasta alinear la pierna.', 'Baja lento sin soltar la tensión.'] },
  leg_curl_lying: { ex: 'curl_femoral', desc: 'Máquina para flexionar las rodillas boca abajo. Trabaja los isquiotibiales.', uso: ['Túmbate boca abajo con el rodillo sobre los tobillos.', 'Flexiona las rodillas llevando los talones hacia los glúteos.', 'Baja lento sin levantar la cadera.'] },
  leg_curl_seated: { ex: 'curl_femoral_sentado', desc: 'Como el curl femoral tumbado pero sentado. Suele estirar más los isquios y trabajarlos mejor.', uso: ['Ajusta el respaldo y el rodillo sobre los tobillos.', 'Flexiona las rodillas llevando los talones hacia abajo y atrás.', 'Sube lento hasta casi extender.'] },
  abductor: { ex: 'abductores', desc: 'Máquina para abrir las piernas contra resistencia. Trabaja el glúteo medio.', uso: ['Siéntate con la espalda apoyada y los pies en los estribos.', 'Abre las piernas controladamente.', 'Vuelve lento sin dejar caer el peso.'] },
  adductor: { ex: 'aductores', desc: 'Máquina para juntar las piernas contra resistencia. Trabaja los aductores (cara interna del muslo).', uso: ['Siéntate con las piernas abiertas dentro de los apoyos.', 'Junta las piernas.', 'Abre lento sin pasarte de rango.'] },
  hip_thrust_m: { ex: 'hip_thrust_maq', desc: 'Máquina con cinturón o barra guiada para hacer hip thrust sin cargar la barra a mano.', uso: ['Apoya la parte alta de la espalda y ajusta el cinturón.', 'Empuja con los talones hasta alinear tronco y muslos.', 'Aprieta glúteos 1 s y baja.'] },
  glute_kick: { ex: 'patada_gluteo', desc: 'Máquina donde apoyas el pecho y empujas una plataforma con el pie hacia atrás. Aísla el glúteo.', uso: ['Apoya el pecho y coloca el pie en la plataforma.', 'Empuja hacia atrás extendiendo la cadera.', 'Vuelve lento sin arquear la espalda baja.'] },
  calf_standing: { ex: 'gemelos_pie', desc: 'Máquina de pie con hombreras y una plataforma para elevar los talones. Gemelos.', uso: ['Coloca las hombreras y las puntas de los pies en el borde de la plataforma.', 'Baja los talones hasta estirar.', 'Sube lo más alto posible y pausa 1 s.'] },
  calf_seated: { ex: 'gemelos_sentado', desc: 'Máquina sentada con almohadilla sobre los muslos. Trabaja sobre todo el sóleo.', uso: ['Coloca la almohadilla sobre las rodillas y las puntas en la plataforma.', 'Baja los talones y luego sube.', 'Pausa arriba.'] },
  // Core
  ab_crunch_m: { ex: 'crunch_maquina', desc: 'Máquina sentada para flexionar el tronco contra resistencia. Abdomen.', uso: ['Ajusta el asiento y agarra las asas.', 'Flexiona el tronco llevando las costillas hacia la pelvis.', 'Vuelve lento.'] },
  captain_chair: { ex: 'elev_piernas_silla', desc: 'Silla con apoyos para los antebrazos para elevar piernas o rodillas sin colgarte. Abdomen inferior.', uso: ['Apoya los antebrazos y la espalda.', 'Sube las rodillas enrollando la pelvis.', 'Baja sin balancearte.'] },
  // Otros
  bands: { ex: 'remo_banda', desc: 'Bandas elásticas de distintas resistencias. Portátiles y útiles en casa o como calentamiento.', uso: ['Revisa que no tengan cortes antes de usarlas.', 'Ancla la banda en un punto firme o píSala con los pies.', 'Mantén tensión durante todo el movimiento.'] },
  trx: { ex: 'remo_trx', desc: 'Correas suspendidas para trabajar con tu propio peso. Se ajusta la dificultad cambiando el ángulo del cuerpo.', uso: ['Verifica que el anclaje esté firme.', 'Inclínate hacia atrás con el cuerpo recto.', 'Cuanto más horizontal estés, más difícil es.'] },
  ropes: { icon: 'pulse', desc: 'Cuerdas largas y pesadas que se ondulan con los brazos. Trabajo cardiovascular y de resistencia del tren superior.', uso: ['Sujeta un extremo en cada mano, rodillas ligeramente flexionadas.', 'Haz ondas alternas o simultáneas durante 20–30 s.', 'Descansa y repite.'] },
  // Cardio
  treadmill: { icon: 'walk', desc: 'Cinta para caminar o correr a velocidad e inclinación ajustables.', uso: ['Engancha el clip de seguridad a tu ropa.', 'Empieza caminando 3–5 min y sube la velocidad poco a poco.', 'Para terminar, baja la velocidad y camina 2–3 min.'], ojo: 'Para ajustar la velocidad sin mirar los pies, no te sueltes del todo de las barras al principio.' },
  bike: { icon: 'bicycle', desc: 'Bicicleta estática con resistencia ajustable. Cardio de bajo impacto.', uso: ['Ajusta el asiento: la rodilla casi extendida al pedal más bajo.', 'Empieza suave unos 5 min y sube la resistencia.', 'Mantén una cadencia constante.'] },
  elliptical: { icon: 'footsteps', desc: 'Máquina de movimiento elíptico para cardio de bajo impacto con brazos y piernas.', uso: ['Sube con los pies planos sobre los pedales.', 'Mantén la postura erguida y mueve brazos y piernas de forma coordinada.', 'Sube la resistencia gradualmente.'] },
  rower: { icon: 'boat', desc: 'Ergómetro de remo: cardio de cuerpo completo.', uso: ['Ata los pies y agarra la manilla.', 'Empuja con las piernas, luego inclina el torso y tira con los brazos.', 'Vuelve en orden inverso: brazos, torso, piernas.'] },
  stairs: { icon: 'trending-up', desc: 'Escaladora: simula subir escaleras. Trabaja piernas y glúteos con cardio.', uso: ['Sube con la espalda recta y los pasos completos.', 'Evita apoyarte pesadamente en las barras.', 'Empieza con ritmo bajo y sube poco a poco.'] },
};

/** Qué ajustar antes de usar cada máquina o equipo. */
export const AJUSTES: Record<string, string[]> = {
  barbell: ['Carga los discos igual en ambos lados.', 'Pon los seguros en las puntas de la barra.'],
  ezbar: ['Carga los discos igual en ambos lados y ponles seguros.'],
  dumbbells: ['Elige el mismo peso en las dos manos.'],
  flat_bench: ['En press: acuéstate con los ojos justo bajo la barra.', 'Comprueba que el banco no se mueva.'],
  incline_bench: ['Ajusta el respaldo a unos 30° (no más vertical).', 'Revisa que el pasador esté bien metido.'],
  rack: ['Pon la barra a la altura del pecho (press) o de los hombros (sentadilla).', 'Coloca los seguros un poco por debajo del punto más bajo.'],
  smith: ['Barra a la altura del pecho o de los hombros según el ejercicio.', 'Ajusta los topes de seguridad.'],
  pullup_bar: ['Si no llegas, usa un cajón o la máquina de dominadas asistidas.'],
  dip_station: ['Si se puede, ajusta el ancho de las barras a tus hombros.'],
  preacher: ['Altura del asiento: las axilas contra el borde de la almohadilla.'],
  back_ext: ['La almohadilla debe quedar bajo la cadera, no sobre el abdomen.', 'Fija los tobillos bajo los rodillos.'],
  chest_press: ['Asiento: las asas a la altura de la mitad del pecho.', 'Pin: elige el peso en la pila (empieza con poco).', 'Espalda pegada al respaldo.'],
  incline_press_m: ['Asiento: las asas a la altura de la parte alta del pecho.', 'Pin: elige el peso en la pila.'],
  pec_deck: ['Asiento: los codos a la altura del pecho.', 'Ajusta el punto de partida para no ir demasiado atrás.', 'Pin: elige el peso.'],
  shoulder_press: ['Asiento: las asas a la altura de los hombros.', 'Pin: elige el peso.'],
  lateral_raise_m: ['Asiento: el eje de giro a la altura de tus hombros.', 'Pin: elige un peso ligero.'],
  rear_delt_m: ['Asiento: las asas a la altura de los hombros.', 'Pecho apoyado en el respaldo.'],
  lat_pulldown: ['Rodillo: bajado hasta que apriete tus muslos.', 'Agarre algo más ancho que los hombros.', 'Pin: elige el peso.'],
  seated_row: ['Asiento: la almohadilla del pecho a la altura de tu esternón.', 'Pin: elige el peso.'],
  tbar_row: ['Apoyo del pecho a una altura donde los brazos cuelguen estirados.'],
  assisted_pullup: ['Pin del contrapeso: más peso = más ayuda.', 'Rodillas en la plataforma.'],
  biceps_m: ['Asiento: los codos alineados con el eje de giro.', 'Pin: elige el peso.'],
  triceps_m: ['Asiento: los codos alineados con el eje de giro.', 'Pin: elige el peso.'],
  cable: ['Altura de la polea según el ejercicio (alta, media o baja).', 'Elige el agarre: cuerda, barra o asa.', 'Pin: elige el peso.'],
  cable_row: ['Rodillas ligeramente dobladas y pies firmes en la plataforma.', 'Pin: elige el peso.'],
  leg_press: ['Respaldo: la espalda baja pegada.', 'Pies separados como los hombros, en el centro de la plataforma.', 'Quita los seguros solo al empezar y vuelve a ponerlos al terminar.'],
  hack: ['Hombreras a la altura de tus hombros.', 'Pies a media altura de la plataforma.'],
  leg_ext: ['Respaldo: las rodillas alineadas con el eje de giro.', 'El rodillo sobre los tobillos.'],
  leg_curl_lying: ['El rodillo justo sobre los tobillos.', 'Rodillas alineadas con el eje de giro.'],
  leg_curl_seated: ['El rodillo justo sobre los tobillos.', 'Rodillas alineadas con el eje de giro.'],
  abductor: ['Ajusta el punto de partida para no empezar demasiado abierto.', 'Espalda apoyada.'],
  adductor: ['Ajusta el punto de partida para no empezar demasiado abierto.', 'Espalda apoyada.'],
  hip_thrust_m: ['Ajusta el cinturón o la plataforma a tu estatura.'],
  glute_kick: ['Ajusta el apoyo del pecho y la plataforma a tu estatura.'],
  calf_standing: ['Hombreras a la altura de tus hombros.', 'Puntas de los pies en el borde de la plataforma.'],
  calf_seated: ['Almohadilla sobre las rodillas, sin apretar de más.'],
  ab_crunch_m: ['Asiento: el eje de giro a la altura de tu cintura.'],
  captain_chair: ['Apoya bien los antebrazos y toda la espalda.'],
  bands: ['Revisa que la banda no tenga cortes.', 'Ánclala a un punto firme.'],
  trx: ['Verifica el anclaje antes de cargar peso.', 'Ajusta la longitud de las correas.'],
  treadmill: ['Engancha el clip de seguridad a tu ropa.', 'Empieza con velocidad baja.'],
  bike: ['Asiento: la rodilla casi estirada con el pedal abajo.'],
};

export function setupLines(equipIds: string[], nameOf: (id: string) => string): { id: string; name: string; lines: string[] }[] {
  return equipIds.filter((id) => AJUSTES[id]).map((id) => ({ id, name: nameOf(id), lines: AJUSTES[id] }));
}

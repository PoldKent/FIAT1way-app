// Guías por síntoma para cualquier Fiat a nafta. Cada guía: pasos (pregunta, cómo verificar, respuestas) y soluciones.
// Orden de lo más barato y fácil a lo más caro. Escrito con palabras propias (manuales M1/M2, informe R1, conocimiento general de mecánica).
import { fuseGoodBad, fuseColors, fuseBoxMap, engineBay, beltStates, camView } from './figs.js?v=202612270815';
const FUSE_FIG = () => `<h4 style="margin:.6rem 0 .2rem">Dónde está la caja</h4>${engineBay('fusibles')}<h4 style="margin:.6rem 0 .2rem">Qué fusibles mirar</h4>${fuseBoxMap()}<p class="small">La tapa de la caja tiene dibujado el número de cada lugar: guíate por eso, porque el esquema es aproximado. En el Uno Way 1.4 Evo: <b>F21</b> es azul de 15 A (bomba de gasolina), <b>F22</b> es amarillo de 20 A (inyectores y bobina) y <b>F18</b> es rojo de 10 A (módulo del motor). En otros Fiat los números cambian: busca en la tapa el dibujo de la bomba, la bobina o “injection”.</p><h4 style="margin:.6rem 0 .2rem">Cómo saber si está quemado</h4>${fuseGoodBad()}<p class="small">El color dice los amperios. Si cambias uno, pon otro del mismo color.</p>${fuseColors()}<p class="small muted">Otra forma, sin sacarlos: cada fusible tiene dos puntitos de metal arriba. Con una lámpara de prueba y el contacto dado, si prende en los dos puntitos el fusible está bien.</p>`;

const NA_STEPS = {
  inicio: {
    q: { img: '', vid: 'Fiat Uno gira mas não pega o que verificar' },
    t: '¿El motor gira cuando das arranque?',
    how: ['Pon la palanca en punto muerto y el freno de mano puesto.', 'Gira la llave hasta arranque unos 3 segundos y suelta.', 'Escucha: ¿el motor da vueltas (rrr-rrr-rrr) como siempre, lento, o solo suena un clic?'],
    need: 'Nada', time: '1 minuto',
    a: [['Gira normal', 'llave'], ['Gira lento, pesado', 'R_bateria'], ['Solo un clic o nada', 'R_clic']],
    links: [['#sonido', '🎙️ Grabar el arranque']],
  },
  llave: {
    q: { img: 'Fiat Uno Evo luz imobilizador painel', vid: '' },
    t: 'Al dar contacto, ¿la luz de la llave del tablero se apaga o queda parpadeando?',
    how: ['Gira la llave solo hasta MAR (contacto), sin arrancar.', 'Mira el tablero 5 segundos: casi todas las luces se apagan solas.', 'Fíjate en el dibujo de un auto con una llave: debe apagarse.'],
    need: 'Nada', time: '1 minuto',
    a: [['Se apaga normal', 'bomba'], ['Queda encendida o parpadea', 'R_inmo']],
    links: [['#tablero', '🚨 Ver las luces del tablero']],
  },
  bomba: {
    q: { img: '', vid: 'Fiat Uno Evo 1.4 barulho bomba de combustível ao dar ignição' },
    t: 'Al dar contacto, ¿se escucha un zumbido de 2 a 3 segundos atrás?',
    how: ['Busca un lugar silencioso y abre las ventanas.', 'Que otra persona dé contacto (MAR) mientras tú escuchas cerca del asiento trasero.', 'Es un zumbido corto que se corta solo: es la bomba de gasolina llenando el circuito.'],
    need: 'Otra persona (ayuda, no es obligatorio)', time: '2 minutos',
    a: [['Sí, zumba', 'correa'], ['No se escucha nada', 'inercial']],
    links: [['#sonido', '🎙️ Escuchar la bomba con la app'], ['#sim3d?s=auto&h=tanque', '🧊 Dónde está la bomba']],
  },
  inercial: {
    q: { img: 'Fiat Uno Evo chave inercial localização', vid: 'Fiat Uno chave inercial onde fica' },
    cmp: ['Un botón de goma, normalmente rojo o negro, en una cajita.', 'Que esté abajo, cerca del marco de la puerta del pasajero o de los pedales.'],
    t: 'Revisa el interruptor de corte de gasolina (si tu versión lo trae). ¿Ahora zumba la bomba?',
    how: ['Primero huele: si hay olor fuerte a gasolina, no lo reactives y llama al taller.', 'Búscalo abajo, junto al marco de la puerta del pasajero, o bajo el tablero cerca de los pedales.', 'Si tiene un botón levantado, apriétalo hasta que haga clic.', 'Vuelve a dar contacto y escucha la bomba.'],
    need: 'Linterna del celular', time: '5 minutos', care: 'No lo reactives si huele a gasolina.',
    a: [['Ahora sí zumba', 'R_inercial'], ['Sigue sin zumbar, o no lo encontré', 'fus21']],
    links: [['#sim3d?s=auto&h=inercial', '🧊 Dónde está el interruptor']],
  },
  fus21: {
    uno: 'Los números F21, F22 y F18 son del Uno Way 1.4 Evo. En tu modelo, busca en la tapa el fusible de la bomba de combustible.',
    q: { img: 'Fiat Uno Evo 1.4 caixa de fusíveis do motor', vid: 'Fiat Uno Evo caixa de fusíveis do motor fusível bomba' },
    cmp: ['El número F21 dibujado en la tapa, al lado de su lugar.', 'Que sea un fusible chico azul con el número 15.', 'En la foto: el hilo de metal adentro, entero o cortado.'],
    t: 'Revisa el fusible F21 (bomba de gasolina, 15 A). ¿Está quemado?',
    how: ['Llave afuera. Abre el capó: la caja negra de fusibles va montada encima de la batería.', 'Saca la tapa; el número de cada fusible está dibujado adentro.', 'Saca el F21 con la pinza de la caja y míralo contra la luz: si el hilo del medio está cortado, está quemado.'],
    need: 'Linterna; un fusible de 15 A de repuesto', time: '10 minutos', care: 'Cambia un fusible solo por otro del mismo amperaje.', fig: FUSE_FIG,
    a: [['Está quemado', 'R_fus21'], ['Está bien', 'R_sincorriente']],
    links: [['#fusibles', '⚡ Tabla de fusibles'], ['#sim3d?s=auto&h=fusibles', '🧊 Dónde está la caja']],
  },
  correa: {
    q: { img: 'correia dentada Fiat Fire Evo 1.4 tampa protetora', vid: 'como verificar correia dentada Fiat Uno Evo 1.4 sem girar o motor' },
    cmp: ['Correa en su lugar, tensa, con todos los dientes.', 'Sin grietas ni bordes deshilachados.', 'Sin aceite ni refrigerante encima.'],
    t: '¿La correa dentada ya se cortó? Revísala sin dar más arranque',
    stop: 'No le des más arranque ni lo remolques en marcha para hacerlo arrancar. Si la correa saltó o se cortó, cada vuelta del motor puede doblar válvulas.',
    why: 'Si el auto se apagó andando, la correa dentada es la primera sospechosa, sobre todo si nunca se cambió. Hay que descartarla antes de cualquier prueba que haga girar el motor.', uno: 'En motores con cadena de distribución (algunos Firefly) este paso no hace falta: la cadena casi nunca se corta.',
    how: ['Si la correa nunca se cambió, o pasó de 5 años o 60.000 km, no hagas pruebas que giren el motor.', 'Que un mecánico quite la tapa plástica del costado del motor (lado del pasajero) y mire la correa con el motor quieto.', 'Busca: correa cortada o suelta, fuera de su lugar, o con dientes que faltan.', 'Aunque la correa se vea sana, que compruebe el punto del motor con las trabas y revise el engranaje del cigüeñal: su dientecito de traba se rompe seguido en los motores Fire y deja el motor fuera de punto con la correa entera.', 'Solo si sabes que la correa está dentro del plazo hay una prueba casera: quitar la tapa del aceite y mirar las levas mientras otra persona da un arranque de un segundo. Si no se mueven, la correa está cortada.'],
    need: 'Un mecánico (para la prueba casera: linterna y otra persona)', time: '15 a 30 minutos en el taller', care: 'Para la prueba casera no metas los dedos ni nada por el agujero, y vuelve a cerrar la tapa.',
    fig: () => `<h4 style="margin:.6rem 0 .2rem">Dónde está la tapa del aceite</h4>${engineBay('aceite')}<p class="small">Busca la tapa con el dibujo de una aceitera. Suele ser una tapa redonda de color, a un costado de la tapa grande del motor.</p><h4 style="margin:.6rem 0 .2rem">Qué vas a ver por el agujero</h4>${camView()}<p class="small">Adentro hay piezas de metal con forma de huevo (levas) y unas palancas encima (balancines). Si la correa está bien, se mueven mientras el motor gira. Si no se mueve nada, la correa se cortó.</p><h4 style="margin:.6rem 0 .2rem">Cómo es la correa</h4>${beltStates()}<p class="small">Es una correa de goma negra con dientes, que une el cigüeñal con el árbol de levas. Está en el costado derecho del motor (lado del pasajero), tapada por una cubierta de plástico negro, así que no se ve sin desarmar. Por eso se revisa mirando las levas.</p>`,
    a: [['Correa sana y el motor a punto', 'fus22'], ['Correa sana, pero el motor fuera de punto', 'R_punto'], ['Cortada, suelta, o las levas no se mueven', 'R_correa'], ['Todavía no la revisó nadie', 'R_correa_revisar']],
    links: [['#sim3d?s=auto&h=correa', '🧊 Dónde está la correa'], ['#correa', '🔧 ¿Te toca cambiarla?']],
  },
  fus22: {
    uno: 'Los números son del Uno Way 1.4 Evo. En tu modelo, busca el fusible de inyección y bobina en la tapa o el manual.',
    q: { img: 'Fiat Uno Evo 1.4 caixa de fusíveis do motor', vid: 'Fiat Uno Evo fusível bobina e bicos injetores' },
    cmp: ['El número F22 en la tapa.', 'Que sea un fusible chico amarillo con el número 20.', 'El hilo de adentro, entero o cortado.'],
    t: 'Revisa el fusible F22 (inyectores y bobina, 20 A). ¿Está quemado?',
    why: 'Si se quema, no hay ni gasolina en los inyectores ni chispa, aunque la bomba suene.',
    how: ['Llave afuera. En la caja de fusibles sobre la batería, busca el F22.', 'Sácalo con la pinza y míralo contra la luz.', 'Aprovecha y revisa el F18 (10 A, módulo del motor).'],
    need: 'Linterna; fusibles de 20 A y 10 A', time: '5 minutos', care: 'Mismo amperaje siempre.', fig: FUSE_FIG,
    a: [['Está quemado', 'R_fus22'], ['Están bien', 'olor']],
    links: [['#fusibles', '⚡ Tabla de fusibles']],
  },
  olor: {
    t: 'Después de unos 5 segundos de arranque, ¿huele a gasolina por el escape?',
    how: ['Da como máximo 3 arranques de 5 segundos, con 30 segundos de pausa entre cada uno.', 'Otra persona huele cerca del caño de escape (no pegado).', 'Si los inyectores echan gasolina pero no hay chispa, normalmente huele.'],
    need: 'Otra persona', time: '3 minutos', care: 'Sin fumar ni llamas cerca.',
    a: [['No huele nada', 'consumo'], ['Sí huele', 'chispa']],
  },
  consumo: {
    t: 'Mientras gira, ¿sube el consumo instantáneo en la pantalla del tablero (o se mueve la aguja de revoluciones)?',
    why: 'Si sube, la computadora ve girar el motor y manda pulsos a los inyectores: esa parte funciona.',
    how: ['Pon la pantalla del tablero en consumo instantáneo (con el botón que cambia la pantalla; el manual dice cuál es en tu tablero).', 'Que otra persona dé arranque 3 segundos mientras miras el número o la aguja.'],
    need: 'Otra persona', time: '2 minutos',
    a: [['Sí, sube o se mueve', 'obd'], ['No se mueve nada', 'R_rotacion']],
  },
  obd: {
    q: { img: 'Fiat Uno Evo conector OBD localização', vid: 'Fiat Uno Evo onde fica o conector OBD2' },
    t: 'Lee los códigos de falla. ¿Qué salió?',
    how: ['Con un lector OBD2 Bluetooth LE y la app: llave en MAR, conectar y “Leer códigos”.', 'O pide en un taller que lean el código con escáner (suele ser lo más barato del diagnóstico).', 'Anota el código exacto, por ejemplo P0230.'],
    need: 'Lector OBD2 Bluetooth LE o un taller', time: '10 minutos',
    a: [['Bomba o mezcla pobre (P0230, P0231, P0087, P0171, P0627)', 'R_gasolina'], ['Bobina o encendido (P0351, P0352, P0300)', 'R_chispa'], ['Sensor del cigüeñal (P0335, P0336)', 'R_rotacion'], ['Sin códigos, o no tengo lector', 'spray']],
    links: [['#obd', '🔌 Abrir el lector OBD2']],
  },
  spray: {
    diesel: 'No uses spray de arranque en un diésel: puede dañar el motor.',
    q: { img: '', vid: 'teste com spray de partida carro não pega' },
    t: 'Prueba con spray de arranque: ¿el motor explota unos segundos y se apaga?',
    why: 'El spray reemplaza a la gasolina por un momento. Si así arranca, hay chispa y compresión, y lo que falta es gasolina.',
    how: ['Mejor que lo haga alguien con experiencia o el taller.', 'Se rocía un chorro corto en la entrada de aire (después del filtro de aire), nunca cerca de cables calientes.', 'Se da arranque enseguida.'],
    need: 'Spray de arranque y alguien con experiencia', time: '10 minutos', care: 'Es muy inflamable. Nunca sobre el escape ni con el motor caliente.',
    a: [['Explota y se apaga', 'R_gasolina'], ['No explota nada', 'chispa']],
  },
  chispa: {
    diesel: 'Un motor diésel no tiene bujías ni bobina: si tu Fiat es diésel, este paso no aplica; el taller revisa inyectores, bujías de precalentamiento y bomba.',
    q: { img: '', vid: 'teste de faísca bobina Fiat Fire Evo 1.4' },
    t: 'Prueba de chispa: ¿salta chispa en una bujía?',
    how: ['La hace el taller con un probador de chispa en el cable de una bujía.', 'También puede mirar las bujías: si salen mojadas de gasolina, llega gasolina y falta chispa.'],
    need: 'Taller (probador de chispa)', time: '15 minutos',
    a: [['No hay chispa', 'R_chispa'], ['Hay chispa', 'final']],
  },
  final: {
    q: { img: '', vid: 'medir pressão de combustível Fiat Fire Evo 1.4 manômetro' },
    t: 'Hay chispa. ¿Llega gasolina con presión? (prueba con manómetro)',
    how: ['El taller conecta un manómetro en la manguera que llega al riel de inyectores.', 'Guía: unos 3,5 a 4,2 bar (medido en otro auto con el mismo motor; no es el dato oficial).', 'Cerca de cero al dar contacto es falla segura.'],
    need: 'Taller (manómetro)', time: '20 minutos',
    a: [['Baja o nula', 'R_gasolina'], ['Normal', 'R_compresion']],
  },
};

const NA_RESULTS = {
  R_gasolina: {
    q: { img: 'Fiat Uno Evo bomba de combustível pré filtro entupido', vid: 'Fiat Uno Evo bomba de combustível pré filtro entupido' },
    t: 'No llega gasolina con presión', lvl: 'Lo más probable en tu caso',
    why: 'La bomba puede sonar y no empujar, o el colador del tanque y el filtro de la línea pueden estar tapados por la goma de la gasolina de 2025–2026.',
    do: ['Pide la medición de presión con manómetro para confirmarlo (guía 3,5–4,2 bar, sin confirmar).', 'Cambia el filtro de gasolina de la línea: es lo más barato.', 'Si sigue baja, que bajen la bomba (bajo el asiento trasero) y miren el colador y si hay goma en el tanque.', 'Si la bomba no da presión con todo limpio, se cambia la bomba. Verifica el número de la tuya antes de comprar.', 'Si la goma llegó a los inyectores, que los limpien con ultrasonido o los cambien.', 'Guarda las piezas viejas y la factura: si el taller confirma que fue la gasolina, pregunta si el seguro de YPFB sigue recibiendo casos.'],
    cost: 'Talleres bolivianos citaron en 2025: reparación por gasolina mala Bs 500–1.000; bomba Bs 2.000 o más; inyectores Bs 500–2.500.',
    links: [['#sim3d?s=combustible', '🧊 Simulación del combustible'], ['#gasolina', '⛽ Gasolina en Bolivia'], ['#caso', '🧩 Lo aprendido de tu falla']],
  },
  R_punto: {
    t: 'Motor fuera de punto con la correa entera', lvl: 'Grave: no gires el motor', bad: true,
    stop: 'No le des más arranque ni lo remolques en marcha para hacerlo arrancar.',
    why: 'La correa pudo saltar dientes, o se rompió el dientecito de traba del engranaje del cigüeñal y el engranaje se corrió. Esto último es una falla común en los motores Fire. Puede doblar válvulas, pero no está confirmado para el 1.4 Fire Evo: las fuentes se contradicen y no hay dato de Fiat.',
    do: ['No le des más arranque ni lo remolques en marcha.', 'Que pongan el motor a punto con las trabas y cambien el engranaje del cigüeñal si su traba está rota, junto con el kit de correa y tensor.', 'Antes de abrir el motor o aceptar un precio de culata: con el motor ya a punto, que mire los pistones con una camarita por los agujeros de las bujías y haga una prueba de fugas en cada cilindro. Si el aire no se escapa, basta el kit de correa.', 'Recién después, que den arranque y midan compresión, chispa y presión de gasolina.'],
    cost: 'Pide cotización del engranaje y del kit de correa antes de aceptar un arreglo de culata.',
    links: [['#correa', '🔧 Correa dentada'], ['#valvulas', '🩺 Válvulas por sonido']],
  },
  R_correa_revisar: {
    t: 'Falta revisar la correa dentada antes de seguir', lvl: 'Importante: no gires el motor', bad: true,
    why: 'Mientras no se sepa si la correa está entera, cualquier arranque puede empeorar el daño. Las demás pruebas de esta guía (gasolina y chispa) hacen girar el motor, así que esperan.',
    do: ['No le des más arranque ni lo remolques en marcha.', 'Llévalo al taller en grúa, o remolcado en punto muerto.', 'Pide que quiten la tapa plástica y miren la correa con el motor quieto.', 'Aunque la correa se vea sana, que compruebe el punto del motor con las trabas y revise el engranaje del cigüeñal: su dientecito de traba se rompe seguido en los motores Fire y deja el motor fuera de punto con la correa entera.', 'Si nunca se cambió, o pasó de 5 años o 60.000 km, que la cambien de todos modos: kit completo con tensor.', 'Con la correa revisada y sana, vuelve a esta guía y sigue con la gasolina y la chispa.'],
    cost: 'Referencia en Brasil (2026): kit R$ 200–350 más R$ 150–300 de mano de obra. No hay precios bolivianos publicados.',
    links: [['#correa', '🔧 ¿Te toca cambiarla? y videos del cambio'], ['#valvulas', '🩺 Válvulas por sonido']],
  },
  R_correa: {
    q: { img: 'correia dentada Fiat Fire Evo 1.4 troca', vid: 'correia dentada Fiat Fire Evo 1.4 troca' },
    t: 'Correa dentada cortada o saltada', lvl: 'Grave: no gires más el motor', bad: true,
    why: 'Sin correa, las válvulas no se mueven y el motor no puede arrancar. Puede doblar válvulas, pero no está confirmado para el 1.4 Fire Evo: las fuentes se contradicen y no hay dato de Fiat.',
    do: ['No des más arranques y no lo remolques en cambio para hacerlo arrancar.', 'Llévalo al taller en grúa, o remolcado en punto muerto.', 'Que cambien el kit completo: correa y tensor. En el 1.4 Evo hacen falta herramientas para trabar el volante y el árbol de levas.', 'Antes de abrir el motor o aceptar un precio de culata: con el motor ya a punto, que mire los pistones con una camarita por los agujeros de las bujías y haga una prueba de fugas en cada cilindro. Si el aire no se escapa, basta el kit de correa.'],
    cost: 'Referencia en Brasil (2026): kit R$ 200–350 más R$ 150–300 de mano de obra; reparar la culata, R$ 2.500–5.000. No hay precios bolivianos publicados.',
    links: [['#sim3d?s=auto&h=correa', '🧊 Dónde está la correa'], ['#correa', '🔧 Cambio y videos'], ['#valvulas', '🩺 Válvulas por sonido']],
  },
  R_chispa: {
    q: { img: 'bobina de ignição Fiat Uno Evo 1.4', vid: 'bobina de ignição Fiat Uno Evo 1.4' },
    t: 'Falta chispa', lvl: 'Segundo sospechoso',
    why: 'Con la bobina muerta la computadora sigue inyectando, así que el consumo del tablero sube igual.',
    do: ['Que revisen el conector de la bobina: si está reseco o flojo, puede recalentarla.', 'Que midan la bobina (una pieza con cables para los 4 cilindros) y los cables de bujía.', 'Revisa el relé principal: es barato y explicó otros casos de “gira y no arranca”.', 'Si tiene alarma no original, que revisen que no esté cortando la bobina.', 'Aprovecha y cambia las bujías si están gastadas: NGK ZKR8B10 o Bosch YR6LEU.'],
    cost: 'Pide cotización; la bobina y los cables suelen costar menos que la bomba.',
    links: [['#sim3d?s=auto&h=bujias', '🧊 Dónde está la bobina'], ['#manual', '📘 Cómo leer una bujía']],
  },
  R_rotacion: {
    q: { img: 'sensor de rotação Fiat Fire Evo 1.4 localização', vid: 'sensor de rotação Fiat Fire Evo 1.4 localização' },
    t: 'La computadora no ve girar el motor', lvl: 'Poco probable si el consumo subía',
    why: 'Sin la señal del sensor del cigüeñal no hay chispa ni inyección.',
    do: ['Lee el código: P0335 o P0336 lo confirman.', 'Que revisen el sensor del cigüeñal, su conector y la rueda dentada que lee.', 'Revisa el fusible F18 (10 A, alimentación del módulo).'],
    cost: 'Pide cotización del sensor; el escáner confirma antes de cambiar.',
    links: [['#obd', '🔌 Lector OBD2'], ['#fusibles', '⚡ Fusibles']],
  },
  R_compresion: {
    t: 'Hay chispa y gasolina, pero no arranca', lvl: 'Revisión mecánica',
    why: 'Si no falta chispa ni gasolina, lo que falta es compresión: correa saltada uno o más dientes, el engranaje del cigüeñal corrido, o válvulas dañadas.',
    do: ['No sigas dando arranque.', 'Que el taller revise la puesta a punto de la correa y mida la compresión de los 4 cilindros.'],
    cost: 'Depende de lo que encuentren; pide diagnóstico antes de autorizar el arreglo.',
    links: [['#sim3d?s=motor', '🧊 Simulación del motor']],
  },
  R_inmo: {
    q: { img: 'Fiat Uno Evo imobilizador chave não reconhece', vid: 'Fiat Uno Evo imobilizador chave não reconhece' },
    t: 'El auto no reconoce la llave', lvl: 'Inmovilizador',
    why: 'El chip de la llave no se comunica con el auto, y la computadora no deja arrancar.',
    do: ['Prueba con la llave de repuesto.', 'Si arranca, el chip de la llave principal falló: un cerrajero o la concesionaria lo programa.', 'Si tampoco arranca, que lo revise un taller con escáner (código P0513).'],
    cost: 'Programar una llave suele costar menos que cualquier pieza del motor; pide cotización.',
    links: [['#tablero', '🚨 Luces del tablero']],
  },
  R_inercial: {
    t: 'Era el interruptor de corte de gasolina', lvl: 'Solucionado si arranca', ok: true,
    why: 'Ese interruptor corta la bomba después de un golpe o un bache fuerte.',
    do: ['Intenta arrancar.', 'Si salta de nuevo sin golpes, que el taller lo revise.'],
    cost: 'Sin costo.',
    links: [['#sim3d?s=auto&h=inercial', '🧊 Dónde está']],
  },
  R_fus21: {
    t: 'Fusible de la bomba quemado', lvl: 'Barato de resolver', ok: true,
    why: 'Sin el F21 la bomba no recibe corriente.',
    do: ['Cámbialo por uno de 15 A.', 'Da contacto y escucha la bomba.', 'Si se vuelve a quemar enseguida, hay un cortocircuito o la bomba está trabada: taller.'],
    cost: 'Un fusible cuesta muy poco.',
    links: [['#fusibles', '⚡ Fusibles']],
  },
  R_fus22: {
    t: 'Fusible de inyectores y bobina quemado', lvl: 'Barato de resolver', ok: true,
    why: 'Sin el F22 no hay inyección ni chispa, aunque la bomba suene.',
    do: ['Cámbialo por uno de 20 A.', 'Intenta arrancar.', 'Si se vuelve a quemar, que el taller busque el cortocircuito (bobina, inyector o cableado).'],
    cost: 'Un fusible cuesta muy poco.',
    links: [['#fusibles', '⚡ Fusibles']],
  },
  R_sincorriente: {
    q: { img: 'relé bomba de combustível Fiat Uno Evo', vid: 'relé bomba de combustível Fiat Uno Evo' },
    t: 'La bomba no recibe corriente', lvl: 'Taller',
    why: 'Con el fusible bien, queda el relé, el cableado o la bomba misma.',
    do: ['Que el taller pruebe el relé de la bomba.', 'Que mida si llegan 12 V al conector de la bomba al dar contacto.', 'Si llega corriente y no gira, se cambia la bomba.'],
    cost: 'Cambio de bomba: Bs 2.000 o más (talleres bolivianos, 2025).',
    links: [['#sim3d?s=combustible', '🧊 Simulación del combustible']],
  },
  R_bateria: {
    q: { img: 'limpar terminal bateria sulfatado', vid: 'limpar terminal bateria sulfatado' },
    t: 'Batería débil o bornes sucios', lvl: 'Eléctrico',
    why: 'Si el motor gira lento, la batería no da suficiente fuerza. Con menos de 10 V la computadora y la bomba pueden fallar.',
    do: ['Mira los bornes: si hay polvo blanco o verde, límpialos y ajústalos.', 'Mide el arranque con la herramienta de sonido.', 'Carga la batería o pide que la midan. Al desconectarla, saca primero el negativo.'],
    cost: 'Limpiar bornes no cuesta nada; una batería nueva sí.',
    links: [['#sonido', '🎙️ Medir el arranque'], ['#sim3d?s=arranque', '🧊 Simulación del arranque'], ['#camara', '📷 Mirar los bornes']],
  },
  R_clic: {
    q: { img: 'carro só faz clique na partida causas', vid: 'carro só faz clique na partida causas' },
    t: 'Batería muy baja, borne suelto o motor de arranque', lvl: 'Eléctrico',
    why: 'Un clic sin giro suele ser falta de corriente o el motor de arranque.',
    do: ['Revisa que los bornes estén firmes y limpios.', 'Si las luces del tablero se apagan al dar arranque, es la batería.', 'Si la batería está bien, que revisen el motor de arranque y su relé.'],
    cost: 'Pide cotización según lo que encuentren.',
    links: [['#sim3d?s=auto&h=bateria', '🧊 Dónde está la batería'], ['#camara', '📷 Mirar los bornes']],
  },
};


// ---------------- Se apaga ----------------
const SA_STEPS = {
  inicio: {
    t: '¿Cuándo se apaga?',
    how: ['Piensa en las últimas veces: ¿se apagó al frenar o detenerte (en ralentí), o andando a velocidad?'],
    need: 'Nada', time: '1 minuto',
    a: [['Al frenar o en ralentí', 'ralenti'], ['Andando, de golpe', 'arranca']],
  },
  ralenti: {
    t: 'Con el motor encendido y quieto, ¿la luz de motor está encendida?',
    how: ['Arranca y deja el motor en ralentí 1 minuto.', 'Mira la luz de motor (el dibujo de un motor, color ámbar).'],
    need: 'Nada', time: '2 minutos',
    a: [['Sí, encendida', 'R_codigo'], ['No', 'R_ralenti']],
    links: [['#tablero', '🚨 Luces del tablero']],
  },
  arranca: {
    t: 'Después de apagarse, ¿vuelve a arrancar?',
    how: ['Espera 30 segundos e intenta arrancar.'],
    need: 'Nada', time: '1 minuto',
    a: [['Sí, enseguida', 'caliente'], ['Solo después de enfriarse 10–15 min', 'R_bobina_calor'], ['No arranca', 'G_noarranca']],
  },
  caliente: {
    t: '¿Pasa más con poca gasolina en el tanque, en subidas o al acelerar fuerte?',
    how: ['Fíjate si coincide con el tanque por debajo de un cuarto o con subidas largas.'],
    need: 'Nada', time: '1 minuto',
    a: [['Sí', 'R_bomba_debil'], ['No, pasa en cualquier momento', 'R_codigo']],
  },
};
const SA_RESULTS = {
  R_ralenti: {
    t: 'Ralentí inestable', lvl: 'Común y barato de revisar',
    why: 'Si se apaga al frenar, suele ser el cuerpo de mariposa sucio, una entrada de aire o un sensor que informa mal.',
    do: ['Que limpien el cuerpo de mariposa (es barato).', 'Que busquen mangueras de vacío sueltas o rotas.', 'En los motores Fire, revisa el acelerador electrónico: los engranajes plásticos de la mariposa y el sensor del pedal suelen gastarse.', 'Lee los códigos aunque la luz esté apagada: puede haber códigos pendientes.'],
    cost: 'Una limpieza de mariposa suele ser de lo más barato del taller.',
    q: { img: 'cuerpo de mariposa sucio Fiat Fire', vid: 'limpeza corpo de borboleta Fiat Fire Evo' },
    links: [['#obd', '🔌 Leer códigos']],
  },
  R_bobina_calor: {
    t: 'Bobina que falla en caliente', lvl: 'Sospecha principal',
    why: 'Una bobina dañada se corta cuando se calienta y vuelve a funcionar al enfriarse.',
    do: ['Que midan la bobina en caliente y miren su conector.', 'Cambia las bujías si están gastadas: las gastadas fuerzan la bobina.', 'Revisa los cables de bujía.'],
    cost: 'Pide cotización de bobina y bujías.',
    q: { img: 'bobina de ignição Fiat Fire', vid: 'bobina esquenta e carro apaga Fiat' },
    links: [['#manual', '📘 Cómo leer una bujía']],
  },
  R_bomba_debil: {
    t: 'Bomba de gasolina débil o filtro tapado', lvl: 'Probable',
    why: 'Con poca gasolina o mucha demanda, una bomba gastada o un filtro tapado no alcanzan a dar presión.',
    do: ['Cambia el filtro de gasolina de la línea.', 'Que midan la presión de combustible.', 'Si sigue baja, que revisen el colador del tanque y la bomba.'],
    cost: 'El filtro es barato; la bomba cuesta más.',
    q: { img: 'filtro de combustível Fiat localização', vid: 'bomba de combustível fraca sintomas' },
    links: [['#sim3d?s=combustible', '🧊 Simulación del combustible']],
  },
  R_codigo: {
    t: 'Lee el código de falla', lvl: 'Siguiente paso',
    why: 'La computadora guarda un código que dice qué sistema falló. Es la pista más directa.',
    do: ['Lee los códigos con el lector OBD2 o en un taller.', 'Anota el código exacto y búscalo en el lector de la app, que lo explica en español.'],
    cost: 'Leer códigos en un taller suele ser barato; con tu propio lector no cuesta nada.',
    links: [['#obd', '🔌 Lector OBD2']],
  },
};

// ---------------- Luz encendida ----------------
const LU_STEPS = {
  inicio: {
    t: '¿De qué color es la luz?',
    how: ['Mira el color: rojo es urgente, ámbar o amarillo es aviso.', 'Si no sabes qué dibujo es, ábrelo en “Luces del tablero”.'],
    need: 'Nada', time: '1 minuto',
    a: [['Roja', 'roja'], ['Ámbar o amarilla', 'ambar']],
    links: [['#tablero', '🚨 Luces del tablero']],
  },
  roja: {
    t: '¿Cuál luz roja?',
    how: ['Detente en un lugar seguro antes de seguir.'],
    need: 'Nada', time: '1 minuto', care: 'Con una luz roja encendida andando, detente en cuanto sea seguro.',
    a: [['Aceite (aceitera)', 'R_aceite'], ['Temperatura (termómetro)', 'G_calor'], ['Batería', 'R_alternador'], ['Freno (signo de exclamación)', 'R_freno_liquido'], ['Otra', 'R_tablero']],
  },
  ambar: {
    t: '¿Cuál luz ámbar?',
    how: ['Fíjate si está fija o si parpadea.'],
    need: 'Nada', time: '1 minuto',
    a: [['Motor, fija', 'R_codigo'], ['Motor, parpadeando', 'R_misfire'], ['ABS o airbag', 'R_abs'], ['Otra', 'R_tablero']],
  },
};
const LU_RESULTS = {
  R_aceite: {
    t: 'Presión de aceite baja', lvl: 'Urgente: apaga el motor', bad: true,
    why: 'Sin presión de aceite el motor se daña en minutos. Si se prende solo al apagarse el motor, es normal.',
    do: ['Apaga el motor en cuanto sea seguro.', 'Espera 10 minutos y mide el aceite con la varilla, en plano.', 'Si falta, completa con el aceite que indica tu manual.', 'Si el nivel está bien y la luz sigue, no lo manejes: llévalo en grúa.'],
    cost: 'Completar aceite es barato; un motor fundido no.',
    links: [['#manual', '📘 Cómo medir el aceite']],
  },
  R_alternador: {
    t: 'El alternador no carga', lvl: 'Te queda poco tiempo de manejo', bad: true,
    why: 'Con la luz de batería encendida andando, el auto funciona solo con la batería hasta que se agota.',
    do: ['Apaga lo que no necesites (aire, radio, luces si es de día).', 'Ve directo a un taller o a casa.', 'Que revisen la correa de accesorios, el alternador y los bornes.'],
    cost: 'Pide cotización; a veces es solo la correa.',
    q: { img: 'correia do alternador Fiat', vid: 'luz da bateria acesa alternador não carrega' },
    links: [['#sim3d?s=arranque', '🧊 Simulación del arranque']],
  },
  R_freno_liquido: {
    t: 'Falta líquido de frenos o freno de mano puesto', lvl: 'No manejes hasta revisarlo', bad: true,
    why: 'Si el freno de mano está suelto y la luz sigue, puede faltar líquido: los frenos pueden fallar.',
    do: ['Revisa que el freno de mano esté bien suelto.', 'Mira el depósito del líquido de frenos: debe estar entre MIN y MAX.', 'Si falta, no lo completes y sigas: hay una fuga o pastillas muy gastadas. Taller.'],
    cost: 'Depende de la causa.',
    links: [['#sim3d?s=auto&h=frenos', '🧊 Dónde está el depósito']],
  },
  R_misfire: {
    t: 'Falla de encendido (luz de motor parpadeando)', lvl: 'Maneja suave hasta el taller',
    why: 'Un cilindro no está quemando bien. La gasolina sin quemar puede dañar el catalizador.',
    do: ['No aceleres fuerte; ve despacio al taller.', 'Lee los códigos: P0300 a P0304 dicen qué cilindro.', 'Revisa bujías, cables y bobina.'],
    cost: 'Bujías y cables son baratos; un catalizador no.',
    links: [['#obd', '🔌 Lector OBD2'], ['#manual', '📘 Cómo leer una bujía']],
  },
  R_abs: {
    t: 'Falla de ABS o airbag', lvl: 'Puedes manejar con cuidado',
    why: 'Con la luz de ABS los frenos funcionan, pero las ruedas pueden bloquearse. Con la de airbag, el airbag podría no abrirse.',
    do: ['Maneja con más distancia de frenado.', 'Que lean el código con un escáner que vea ABS y airbag (un lector OBD2 simple solo ve el motor).'],
    cost: 'Pide diagnóstico con escáner.',
    links: [['#tablero', '🚨 Luces del tablero']],
  },
  R_tablero: {
    t: 'Busca qué significa la luz', lvl: 'Consulta',
    why: 'Cada dibujo tiene un significado distinto.',
    do: ['Ábrela en “Luces del tablero” y toca el dibujo parecido.', 'Si no la encuentras, búscala en tu manual.'],
    cost: 'Sin costo.',
    links: [['#tablero', '🚨 Luces del tablero']],
  },
  R_codigo: SA_RESULTS.R_codigo,
};

// ---------------- Se calienta ----------------
const CA_STEPS = {
  inicio: {
    t: 'Con el motor frío, ¿falta refrigerante en el depósito?',
    how: ['Espera a que el motor esté frío: nunca abras el depósito en caliente.', 'Mira el depósito de plástico: el líquido debe estar entre MIN y MAX.'],
    need: 'Motor frío', time: '5 minutos', care: 'En caliente el líquido sale a presión y quema.',
    a: [['Falta líquido', 'fuga'], ['El nivel está bien', 'venti']],
    links: [['#sim3d?s=auto&h=refrigerante', '🧊 Dónde está el depósito'], ['#sim3d?s=enfriamiento', '🧊 Simulación del enfriamiento']],
  },
  fuga: {
    t: '¿Ves goteo o manchas debajo del auto, o en mangueras y radiador?',
    how: ['Mira debajo del frente con el auto parado toda la noche.', 'Mira mangueras y radiador buscando restos secos de color.'],
    need: 'Linterna', time: '10 minutos',
    a: [['Sí, hay goteo', 'R_fuga'], ['No veo goteo', 'R_junta']],
  },
  venti: {
    t: 'Con el motor caliente en ralentí, ¿se prende el ventilador del radiador?',
    how: ['Deja el motor en ralentí hasta que la temperatura suba (unos 10–15 min).', 'Escucha y mira el ventilador detrás de la parrilla: debe arrancar solo.'],
    need: 'Paciencia', time: '15 minutos', care: 'No acerques las manos al ventilador: arranca sin aviso.',
    a: [['No se prende', 'fusvent'], ['Sí se prende', 'R_termostato']],
  },
  fusvent: {
    t: 'Revisa los fusibles del ventilador. ¿Alguno está quemado?',
    uno: 'En el Uno Way 1.4 Evo son F06 (30 A) y F07 (40 A). En tu modelo, busca el dibujo del ventilador en la tapa.',
    how: ['Llave afuera. Abre la caja de fusibles del motor.', 'Busca los fusibles grandes del ventilador y míralos contra la luz.'],
    need: 'Linterna', time: '10 minutos',
    a: [['Quemado', 'R_fus_vent'], ['Están bien', 'R_vent']],
    links: [['#fusibles', '⚡ Fusibles']],
    fig: () => fuseGoodBad(),
  },
};
const CA_RESULTS = {
  R_fuga: { t: 'Pérdida de refrigerante', lvl: 'Arreglar antes de manejar lejos', why: 'Una manguera, el radiador o la bomba de agua pierden líquido.', do: ['Completa con el refrigerante que indica tu manual, en frío.', 'Que cambien la pieza que gotea.', 'No uses solo agua por mucho tiempo.'], cost: 'Una manguera es barata; la bomba de agua cuesta más.', q: { img: 'vazamento de líquido de arrefecimento Fiat', vid: 'carro esquentando vazamento radiador' }, links: [['#manual', '📘 Refrigerante']] },
  R_junta: { t: 'Pierde líquido sin goteo: posible junta de culata', lvl: 'Taller pronto', bad: true, why: 'Si falta líquido sin goteo, puede estar entrando al motor. Señales: humo blanco con olor dulce o aceite color café con leche.', do: ['Mira la varilla de aceite: si se ve como café con leche, no lo uses.', 'Que hagan una prueba de presión del sistema y de gases en el refrigerante.'], cost: 'Pide diagnóstico antes de autorizar.', links: [['#manual', '📘 Cómo medir el aceite']] },
  R_fus_vent: { t: 'Fusible del ventilador quemado', lvl: 'Barato', ok: true, why: 'Sin el fusible el ventilador no arranca y el motor se calienta parado.', do: ['Cámbialo por uno del mismo amperaje.', 'Si se vuelve a quemar, el motor del ventilador puede estar trabado: taller.'], cost: 'Un fusible es muy barato.', links: [['#fusibles', '⚡ Fusibles']] },
  R_vent: { t: 'El ventilador no arranca', lvl: 'Taller', why: 'Con los fusibles bien, puede ser el relé, el sensor de temperatura o el motor del ventilador.', do: ['Que prueben el relé y el motor del ventilador.', 'Que lean códigos de temperatura (P0115 a P0118, P0480).'], cost: 'Pide cotización.', links: [['#obd', '🔌 Lector OBD2']] },
  R_termostato: { t: 'Termostato, bomba de agua o radiador tapado', lvl: 'Taller', why: 'Si hay líquido y el ventilador funciona, el líquido no está circulando bien.', do: ['Que revisen el termostato (suele trabarse cerrado).', 'Que revisen la bomba de agua y si el radiador está tapado.'], cost: 'El termostato suele ser barato.', links: [['#sim3d?s=enfriamiento', '🧊 Simulación del enfriamiento']] },
};

// ---------------- Ruidos ----------------
const RU_STEPS = {
  inicio: {
    t: '¿Cuándo se escucha el ruido?',
    how: ['Puedes grabarlo con la herramienta de sonido para mostrarlo en el taller.'],
    need: 'Nada', time: '2 minutos',
    a: [['Chirrido al arrancar en frío o al girar el volante', 'R_correa_acc'], ['Al frenar', 'R_pastillas'], ['Golpes o ruido en una rueda', 'G_ruedas'], ['Clac-clac al girar con el volante a fondo', 'R_homocinetica'], ['Golpeteo del motor que sube con las revoluciones', 'R_motor_ruido']],
    links: [['#sonido', '🎙️ Grabar el ruido']],
  },
};
const RU_RESULTS = {
  R_correa_acc: { t: 'Correa de accesorios floja o gastada', lvl: 'Barato', why: 'La correa que mueve el alternador y la dirección patina y chirría.', do: ['Que revisen su tensión y desgaste.', 'Si tiene grietas, se cambia.'], cost: 'Una correa de accesorios es barata.', q: { img: 'correia do alternador gasta', vid: 'barulho correia do alternador chiando' }, links: [['#sonido', '🎙️ Analizar el sonido']] , links: [['#correas', '🛞 Correas del motor']] },
  R_pastillas: { t: 'Pastillas de freno gastadas', lvl: 'Revisar pronto', why: 'Muchas pastillas traen un testigo que chilla cuando quedan finas.', do: ['Que midan las pastillas y los discos.', 'No esperes al ruido metálico: ahí ya rayan el disco.'], cost: 'Las pastillas son baratas; los discos cuestan más.', links: [] },
  R_homocinetica: { t: 'Junta homocinética', lvl: 'Revisar pronto', why: 'Un clac-clac al girar con el volante a fondo suele ser la junta homocinética, muchas veces por una goma protectora rota.', do: ['Mira si la goma (fuelle) de la rueda delantera está rota y con grasa salpicada.', 'Que cambien la junta o el fuelle.'], cost: 'El fuelle es barato si se cambia a tiempo.', links: [] },
  R_motor_ruido: { t: 'Ruido interno del motor', lvl: 'Taller ya', bad: true, why: 'Un golpeteo que sigue las revoluciones puede ser falta de aceite, válvulas o algo interno.', do: ['Mide el aceite ahora.', 'No exijas el motor hasta que lo revisen.', 'Graba el sonido para mostrarlo.'], cost: 'Depende de la causa.', links: [['#manual', '📘 Cómo medir el aceite'], ['#sonido', '🎙️ Grabar']] },
};

// ---------------- Frenos ----------------
const FR_STEPS = {
  inicio: {
    t: '¿Qué notas al frenar?',
    how: ['Prueba en un lugar vacío y a poca velocidad.'],
    need: 'Nada', time: '2 minutos', care: 'Si el pedal se va al fondo, no manejes: llévalo en grúa.',
    a: [['El pedal se hunde o está esponjoso', 'R_aire'], ['Chilla o raspa', 'R_pastillas'], ['Vibra el volante o el pedal', 'R_discos'], ['El auto tira hacia un lado', 'R_caliper'], ['Luz de freno encendida', 'R_freno_liquido']],
  },
};
const FR_RESULTS = {
  R_aire: { t: 'Aire o falta de líquido en los frenos', lvl: 'No manejes', bad: true, why: 'Un pedal esponjoso significa aire, fuga o líquido viejo.', do: ['Mira el nivel del depósito.', 'Que busquen fugas y purguen los frenos.', 'El líquido se cambia cada 2 años.'], cost: 'Una purga es barata.', links: [['#sim3d?s=auto&h=frenos', '🧊 Dónde está el depósito']] },
  R_pastillas: RU_RESULTS.R_pastillas,
  R_discos: { t: 'Discos de freno deformados', lvl: 'Revisar', why: 'Un disco torcido hace vibrar el pedal o el volante al frenar.', do: ['Que midan los discos: se rectifican o se cambian.'], cost: 'Pide cotización.', links: [] },
  R_caliper: { t: 'Freno trabado o pastillas desparejas', lvl: 'Revisar pronto', why: 'Si un lado frena más, puede haber una pinza trabada.', do: ['Después de andar, toca con cuidado las llantas: la más caliente suele ser la trabada.', 'Que revisen las pinzas.'], cost: 'Pide cotización.', links: [] },
  R_freno_liquido: LU_RESULTS.R_freno_liquido,
};

// ---------------- Eléctrico ----------------
const EL_STEPS = {
  inicio: {
    t: '¿Qué pasa?',
    how: ['Elige lo que más se parece.'],
    need: 'Nada', time: '1 minuto',
    a: [['No da ninguna señal de vida', 'R_bateria_muerta'], ['Una sola cosa no funciona (luz, vidrio, radio)', 'R_fusible'], ['La batería se descarga seguido', 'carga']],
  },
  carga: {
    t: 'Andando, ¿se prende la luz de batería?',
    how: ['Fíjate en el tablero mientras manejas.'],
    need: 'Nada', time: '5 minutos',
    a: [['Sí', 'R_alternador'], ['No', 'R_consumo']],
  },
};
const EL_RESULTS = {
  R_bateria_muerta: { t: 'Batería descargada o borne suelto', lvl: 'Común', why: 'Si nada se enciende, no llega corriente.', do: ['Mira los bornes: firmes y sin polvo blanco o verde.', 'Prueba con cables de arranque o un cargador.', 'Si la batería tiene más de 3–4 años, puede estar terminada.'], cost: 'Limpiar bornes no cuesta; una batería sí.', links: [['#sim3d?s=auto&h=bateria', '🧊 Dónde está la batería'], ['#camara', '📷 Mirar los bornes']] },
  R_fusible: { t: 'Fusible de ese circuito', lvl: 'Barato', ok: true, why: 'Cuando falla una sola cosa, casi siempre es su fusible.', do: ['Busca en la tabla de fusibles qué número la alimenta.', 'Míralo contra la luz y cámbialo por uno igual.'], cost: 'Un fusible es muy barato.', links: [['#fusibles', '⚡ Tabla de fusibles']] },
  R_consumo: { t: 'Algo queda encendido o la batería está vieja', lvl: 'Revisar', why: 'Si el alternador carga, algo consume con el auto apagado o la batería ya no retiene carga.', do: ['Revisa luces interiores, baúl y radios agregados.', 'Que midan el consumo con el auto apagado y prueben la batería.'], cost: 'Pide cotización.', links: [] },
  R_alternador: LU_RESULTS.R_alternador,
};

// ---------------- Humo ----------------
const HU_STEPS = {
  inicio: {
    t: '¿De qué color es el humo del escape?',
    how: ['Míralo con el motor caliente, no solo al arrancar en frío.'],
    need: 'Nada', time: '2 minutos',
    a: [['Blanco fino solo en frío, que desaparece', 'R_vapor'], ['Blanco espeso con olor dulce', 'R_junta'], ['Azulado o gris', 'R_aceite_quema'], ['Negro', 'R_rica']],
  },
};
const HU_RESULTS = {
  R_vapor: { t: 'Vapor de agua normal', lvl: 'Tranquilo', ok: true, why: 'En frío se condensa agua en el escape y sale como vapor blanco.', do: ['Nada, si desaparece al calentarse y no falta refrigerante.'], cost: 'Sin costo.', links: [] },
  R_junta: CA_RESULTS.R_junta,
  R_aceite_quema: { t: 'El motor quema aceite', lvl: 'Revisar', why: 'Humo azulado es aceite que entra a la combustión: anillos, retenes de válvulas o turbo.', do: ['Mide el aceite cada semana y anota cuánto baja.', 'Que midan compresión.'], cost: 'Pide diagnóstico.', links: [['#manual', '📘 Cómo medir el aceite']] },
  R_rica: { t: 'Mezcla rica: sobra gasolina', lvl: 'Revisar', why: 'Humo negro es gasolina sin quemar: filtro de aire sucio, inyector que gotea o un sensor que informa mal.', do: ['Revisa el filtro de aire.', 'Lee los códigos (P0172 es mezcla rica).', 'Que revisen inyectores.'], cost: 'El filtro de aire es barato.', links: [['#obd', '🔌 Lector OBD2']] },
};

// ---------------- Ruidos en las ruedas ----------------
const RW_SAFE = 'Si sospechas de una rótula o de la dirección, no uses el auto hasta que lo revise un mecánico. Una rótula que se suelta puede dejar la rueda sin control.';
const RW_STEPS = {
  inicio: {
    t: '¿Cuándo suena la rueda?',
    why: 'El momento en que suena dice mucho de qué pieza es. Graba el ruido para mostrárselo al mecánico, pero el micrófono solo orienta: nunca confirma que una rueda esté bien.',
    how: ['Piensa en cuándo aparece: al pasar baches, al girar, al frenar o según la velocidad.', 'Para grabar: con el auto quieto, o que grabe otra persona mientras tú manejas despacio en un lugar seguro. Nunca grabes mientras manejas.'],
    need: 'Nada', time: '2 minutos',
    a: [['En baches, lomos o calles de piedra', 'baches'], ['Al girar el volante', 'girar'], ['Zumbido que crece con la velocidad', 'velocidad'], ['Al frenar', 'G_frenos']],
    links: [['#sonido', '🎙️ Grabar el ruido']],
  },
  baches: {
    t: 'En los baches, ¿cómo suena?',
    stop: RW_SAFE,
    how: ['Con el auto quieto, motor apagado y freno de mano, que otra persona mueva el volante de lado a lado, rápido y corto.', 'Tú escucha agachado cerca de cada rueda delantera. Puedes grabar con el celular apoyado en el piso, cerca de la rueda.', 'También puedes empujar con fuerza el auto hacia abajo en cada esquina y soltar.'],
    need: 'Otra persona', time: '10 minutos', care: 'No metas las manos entre la rueda y la carrocería mientras otra persona mueve el volante.',
    a: [['“Toc toc” metálico en una rueda de adelante', 'R_rotula'], ['Crujido o chillido de goma', 'R_bujes'], ['Golpe seco y el auto rebota varias veces', 'R_amortiguador']],
    links: [['#sim3d?s=auto&h=frenos', '🧊 Ver la rueda en 3D'], ['#sonido', '🎙️ Grabar el ruido']],
  },
  girar: {
    t: 'Al girar, ¿cómo y dónde suena?',
    how: ['Primero con el auto quieto y el motor encendido: gira el volante de un lado al otro.', 'Después, solo si no suena nada quieto, en un lugar amplio y despacio: da una vuelta cerrada con el volante a fondo, a cada lado. Que grabe otra persona.'],
    need: 'Lugar amplio y otra persona', time: '10 minutos',
    a: [['Chillido al girar el volante a fondo, con el auto quieto', 'R_correa_dir'], ['Toc o crujido al mover el volante quieto', 'R_rotula'], ['Clac-clac al girar andando, con el volante a fondo', 'R_homocinetica2']],
  },
  velocidad: {
    t: 'El zumbido, ¿cambia al doblar?',
    how: ['En una calle tranquila, a velocidad constante, que la otra persona escuche si el zumbido sube o baja al doblar a la izquierda y a la derecha.', 'Si sube al doblar hacia un lado, suele ser el rodamiento de la rueda del lado contrario.'],
    need: 'Otra persona', time: '10 minutos',
    a: [['Sí, sube o baja al doblar', 'R_rodamiento'], ['No cambia; vibra el volante a cierta velocidad', 'R_balanceo'], ['No cambia y no vibra', 'R_neumaticos']],
  },
};
const RW_RESULTS = {
  R_rotula: { t: 'Rótula o terminal de dirección flojo', lvl: 'No uses el auto', bad: true, stop: RW_SAFE,
    why: 'Un “toc toc” metálico en una rueda de adelante, en baches o al mover el volante, es la señal típica de una rótula o un terminal de dirección con juego.',
    do: ['No uses el auto. Si tienes que moverlo, que sea despacio y solo hasta el taller más cerca, o en grúa.', 'Que el mecánico levante el auto y mueva la rueda con las manos para ver el juego de rótulas y terminales.', 'Si cambian una rótula o un terminal, después hace falta alinear.'],
    cost: 'Pide cotización de la pieza y de la alineación.', links: [['#sonido', '🎙️ Grabar el ruido para el mecánico']] },
  R_bujes: { t: 'Bujes o bieletas de la suspensión', lvl: 'Revisar pronto',
    why: 'Los crujidos y chillidos de goma en baches suelen venir de bujes o bieletas gastados.',
    do: ['Que el mecánico revise bujes, bieletas y también rótulas, porque el sonido no alcanza para descartarlas.', 'Mientras tanto, maneja con calma en calles malas.'],
    cost: 'Las bieletas y los bujes suelen ser de los arreglos de suspensión más baratos.' },
  R_amortiguador: { t: 'Amortiguadores gastados', lvl: 'Revisar pronto',
    why: 'Si el auto rebota varias veces después de un bache, los amortiguadores ya no frenan el movimiento.',
    do: ['Que el mecánico revise amortiguadores, sus topes y bases.', 'Se cambian de a pares (los dos de adelante o los dos de atrás).'],
    cost: 'Pide cotización por el par.' },
  R_correa_dir: { t: 'Correa de la dirección floja o gastada', lvl: 'Barato',
    why: 'Un chillido al girar el volante a fondo suele ser la correa de la bomba de dirección que patina.',
    do: ['Que revisen la tensión y el estado de la correa de la dirección.', 'Si el volante se pone duro de golpe, la correa se soltó o se cortó: maneja despacio hasta el taller.'],
    cost: 'Una correa de accesorios cuesta poco.', links: [['#correas', '🛞 Correas del motor']] },
  R_homocinetica2: { t: 'Junta homocinética', lvl: 'Revisar pronto',
    why: 'Un clac-clac al girar con el volante a fondo suele ser la junta homocinética, muchas veces porque se rompió la goma que la protege.',
    do: ['Mira detrás de la rueda delantera si la goma con forma de acordeón está rota o tiene grasa alrededor.', 'Que la revisen pronto: si se rompe del todo, el auto deja de avanzar.'],
    cost: 'Si solo está rota la goma y se cambia a tiempo, es mucho más barato que la junta.' },
  R_rodamiento: { t: 'Rodamiento de rueda', lvl: 'Revisar pronto',
    why: 'Un zumbido que crece con la velocidad y cambia al doblar suele ser un rodamiento de rueda gastado.',
    do: ['Que el mecánico levante el auto, gire cada rueda con la mano y busque ruido o juego.', 'Si el zumbido es fuerte o la rueda se calienta mucho, no hagas viajes largos hasta cambiarlo.'],
    cost: 'Pide cotización del rodamiento y la mano de obra.' },
  R_balanceo: { t: 'Balanceo o neumático deformado', lvl: 'Barato',
    why: 'Si el volante vibra solo a cierta velocidad, lo más común es que las ruedas necesiten balanceo, o que un neumático tenga un bulto.',
    do: ['Mira si algún neumático tiene un bulto o desgaste raro.', 'Pide balanceo y revisión de alineación.'],
    cost: 'El balanceo es barato.' },
  R_neumaticos: { t: 'Ruido de los neumáticos', lvl: 'Revisar',
    why: 'Algunos neumáticos gastados de forma despareja zumban al rodar, sin que haya una pieza rota.',
    do: ['Mira el desgaste de cada neumático y la presión.', 'Si el ruido sigue o aparece otro, que el mecánico revise rodamientos y suspensión: el sonido solo no alcanza para descartarlos.'],
    cost: 'Revisar presión y desgaste no cuesta nada.' },
};

export const GUIDES = {
  noarranca: { t: 'No arranca', icon: '🔑', sub: 'Gira y no arranca, o no gira', steps: NA_STEPS, results: NA_RESULTS, example: MY_CASE_NA(),
    intro: 'Mientras no descartes la correa dentada, <b>no lo remolques en cambio para hacerlo arrancar</b>. Si la luz roja de aceite se prendió mientras andaba, antes de apagarse, no des arranque y revisa el nivel. Si se prendió justo al apagarse, es normal.' },
  seapaga: { t: 'Se apaga', icon: '⏹️', sub: 'Al frenar o andando', steps: SA_STEPS, results: SA_RESULTS },
  luz: { t: 'Luz encendida', icon: '🚨', sub: 'Motor, aceite, batería, freno', steps: LU_STEPS, results: LU_RESULTS },
  calor: { t: 'Se calienta', icon: '🌡️', sub: 'Temperatura alta', steps: CA_STEPS, results: CA_RESULTS, intro: 'Si la aguja o las barras llegan al rojo, detente, apaga el motor y deja que se enfríe. <b>No abras el depósito en caliente.</b>' },
  ruidos: { t: 'Ruidos', icon: '🔊', sub: 'Chirridos, golpes, clac-clac', steps: RU_STEPS, results: RU_RESULTS },
  ruedas: { t: 'Ruido en una rueda', icon: '🛞', sub: 'Toc-toc, crujidos, zumbido', steps: RW_STEPS, results: RW_RESULTS, intro: 'El micrófono orienta, pero no confirma: <b>nunca des una rueda por buena solo por cómo suena</b>. Graba con el auto quieto o que grabe otra persona; nunca quien maneja.' },
  frenos: { t: 'Frenos', icon: '🛑', sub: 'Pedal, ruidos, vibración', steps: FR_STEPS, results: FR_RESULTS },
  electrico: { t: 'Eléctrico', icon: '🔋', sub: 'Batería, luces, fusibles', steps: EL_STEPS, results: EL_RESULTS },
  humo: { t: 'Humo', icon: '💨', sub: 'Blanco, azul o negro', steps: HU_STEPS, results: HU_RESULTS },
};
function MY_CASE_NA() { return { n: 'Ejemplo real: Uno Way que se apagó andando', path: [['inicio', 'Gira normal'], ['llave', 'Se apaga normal'], ['bomba', 'Sí, zumba']] }; }

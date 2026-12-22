// Asistente paso a paso: "gira pero no arranca" y fallas de arranque.
// Cada paso dice qué revisar, cómo hacerlo, qué necesitas y con qué cuidado; cada camino termina en una solución.
// Orden: de lo más barato y fácil a lo más caro. Escrito con palabras propias (manuales M1/M2, informe del caso R1).

import { fuseGoodBad, fuseColors, fuseBoxMap, engineBay, beltStates, camView } from './figs.js';

const FUSE_FIG = () => `<h4 style="margin:.6rem 0 .2rem">Dónde está la caja</h4>${engineBay('fusibles')}<h4 style="margin:.6rem 0 .2rem">Qué fusibles mirar</h4>${fuseBoxMap()}<p class="small">La tapa de la caja tiene dibujado el número de cada lugar: guíate por eso, porque el esquema es aproximado. <b>F21</b> es azul de 15 A (bomba de gasolina). <b>F22</b> es amarillo de 20 A (inyectores y bobina). <b>F18</b> es rojo de 10 A (módulo del motor).</p><h4 style="margin:.6rem 0 .2rem">Cómo saber si está quemado</h4>${fuseGoodBad()}<p class="small">El color dice los amperios. Si cambias uno, pon otro del mismo color.</p>${fuseColors()}<p class="small muted">Otra forma, sin sacarlos: cada fusible tiene dos puntitos de metal arriba. Con una lámpara de prueba y el contacto dado, si prende en los dos puntitos el fusible está bien.</p>`;

const STEPS = {
  inicio: {
    t: '¿El motor gira cuando das arranque?',
    how: ['Pon la palanca en punto muerto y el freno de mano puesto.', 'Gira la llave hasta arranque unos 3 segundos y suelta.', 'Escucha: ¿el motor da vueltas (rrr-rrr-rrr) como siempre, lento, o solo suena un clic?'],
    need: 'Nada', time: '1 minuto',
    a: [['Gira normal', 'llave'], ['Gira lento, pesado', 'R_bateria'], ['Solo un clic o nada', 'R_clic']],
    links: [['#sonido', '🎙️ Grabar el arranque']],
  },
  llave: {
    t: 'Al dar contacto, ¿la luz de la llave del tablero se apaga o queda parpadeando?',
    how: ['Gira la llave solo hasta MAR (contacto), sin arrancar.', 'Mira el tablero 5 segundos: casi todas las luces se apagan solas.', 'Fíjate en el dibujo de un auto con una llave: debe apagarse.'],
    need: 'Nada', time: '1 minuto',
    a: [['Se apaga normal', 'bomba'], ['Queda encendida o parpadea', 'R_inmo']],
    links: [['#tablero', '🚨 Ver las luces del tablero']],
  },
  bomba: {
    t: 'Al dar contacto, ¿se escucha un zumbido de 2 a 3 segundos atrás?',
    how: ['Busca un lugar silencioso y abre las ventanas.', 'Que otra persona dé contacto (MAR) mientras tú escuchas cerca del asiento trasero.', 'Es un zumbido corto que se corta solo: es la bomba de gasolina llenando el circuito.'],
    need: 'Otra persona (ayuda, no es obligatorio)', time: '2 minutos',
    a: [['Sí, zumba', 'correa'], ['No se escucha nada', 'inercial']],
    links: [['#sonido', '🎙️ Escuchar la bomba con la app'], ['#sim3d?s=auto&h=tanque', '🧊 Dónde está la bomba']],
  },
  inercial: {
    t: 'Revisa el interruptor de corte de gasolina (si tu versión lo trae). ¿Ahora zumba la bomba?',
    how: ['Primero huele: si hay olor fuerte a gasolina, no lo reactives y llama al taller.', 'Búscalo abajo, junto al marco de la puerta del pasajero, o bajo el tablero cerca de los pedales.', 'Si tiene un botón levantado, apriétalo hasta que haga clic.', 'Vuelve a dar contacto y escucha la bomba.'],
    need: 'Linterna del celular', time: '5 minutos', care: 'No lo reactives si huele a gasolina.',
    a: [['Ahora sí zumba', 'R_inercial'], ['Sigue sin zumbar, o no lo encontré', 'fus21']],
    links: [['#sim3d?s=auto&h=inercial', '🧊 Dónde está el interruptor']],
  },
  fus21: {
    t: 'Revisa el fusible F21 (bomba de gasolina, 15 A). ¿Está quemado?',
    how: ['Llave afuera. Abre el capó: la caja negra de fusibles va montada encima de la batería.', 'Saca la tapa; el número de cada fusible está dibujado adentro.', 'Saca el F21 con la pinza de la caja y míralo contra la luz: si el hilo del medio está cortado, está quemado.'],
    need: 'Linterna; un fusible de 15 A de repuesto', time: '10 minutos', care: 'Cambia un fusible solo por otro del mismo amperaje.', fig: FUSE_FIG,
    a: [['Está quemado', 'R_fus21'], ['Está bien', 'R_sincorriente']],
    links: [['#fusibles', '⚡ Tabla de fusibles'], ['#sim3d?s=auto&h=fusibles', '🧊 Dónde está la caja']],
  },
  correa: {
    t: 'Antes de seguir dando arranque: ¿se mueve el árbol de levas cuando giras el motor?',
    why: 'Tu auto se apagó andando. Si la correa dentada se cortó, cada arranque puede dañar más el motor, por eso se revisa primero.',
    how: ['Motor apagado y frío. Quita la tapa por donde se echa el aceite, arriba del motor.', 'Alumbra adentro con la linterna: verás piezas metálicas (levas y balancines).', 'Que otra persona dé un arranque corto de 2 segundos mientras miras por el agujero.', 'Si esas piezas se mueven, la correa trabaja. Si no se mueve nada, la correa está cortada.', 'Puedes apuntar la cámara del celular con el detector de movimiento.'],
    need: 'Linterna y otra persona', time: '10 minutos', care: 'No metas los dedos ni nada por el agujero. Vuelve a cerrar la tapa.',
    fig: () => `<h4 style="margin:.6rem 0 .2rem">Dónde está la tapa del aceite</h4>${engineBay('aceite')}<p class="small">Busca la tapa con el dibujo de una aceitera. En la foto de tu motor parece ser la tapa redonda naranja, a la izquierda y delante de la tapa grande del motor (visto desde el frente) <span class="pill warn">confírmalo por el dibujo</span>.</p><h4 style="margin:.6rem 0 .2rem">Qué vas a ver por el agujero</h4>${camView()}<p class="small">Adentro hay piezas de metal con forma de huevo (levas) y unas palancas encima (balancines). Si la correa está bien, se mueven mientras el motor gira. Si no se mueve nada, la correa se cortó.</p><h4 style="margin:.6rem 0 .2rem">Cómo es la correa</h4>${beltStates()}<p class="small">Es una correa de goma negra con dientes, que une el cigüeñal con el árbol de levas. Está en el costado derecho del motor (lado del pasajero), tapada por una cubierta de plástico negro, así que no se ve sin desarmar. Por eso se revisa mirando las levas.</p>`,
    a: [['Se mueve', 'fus22'], ['No se mueve nada', 'R_correa'], ['No pude ver', 'correa2']],
    links: [['#camara', '📷 Detector de movimiento'], ['#sim3d?s=motor', '🧊 Simulación: correa cortada']],
  },
  correa2: {
    t: 'Escucha el arranque: ¿gira más rápido y liviano que antes, parejo, como sin fuerza?',
    how: ['Graba un arranque de 3 segundos con la herramienta de sonido, modo “Arranque”.', 'Si la app dice “sin compresión”, o lo notas más liviano que de costumbre, sospecha de la correa.'],
    need: 'El celular', time: '2 minutos',
    a: [['Suena normal, con fuerza', 'fus22'], ['Liviano, sin compresión', 'R_correa']],
    links: [['#sonido', '🎙️ Grabar el arranque']],
  },
  fus22: {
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
    t: 'Lee los códigos de falla. ¿Qué salió?',
    how: ['Con un lector OBD2 Bluetooth LE y la app: llave en MAR, conectar y “Leer códigos”.', 'O pide en un taller que lean el código con escáner (suele ser lo más barato del diagnóstico).', 'Anota el código exacto, por ejemplo P0230.'],
    need: 'Lector OBD2 Bluetooth LE o un taller', time: '10 minutos',
    a: [['Bomba o mezcla pobre (P0230, P0231, P0087, P0171, P0627)', 'R_gasolina'], ['Bobina o encendido (P0351, P0352, P0300)', 'R_chispa'], ['Sensor del cigüeñal (P0335, P0336)', 'R_rotacion'], ['Sin códigos, o no tengo lector', 'spray']],
    links: [['#obd', '🔌 Abrir el lector OBD2']],
  },
  spray: {
    t: 'Prueba con spray de arranque: ¿el motor explota unos segundos y se apaga?',
    why: 'El spray reemplaza a la gasolina por un momento. Si así arranca, hay chispa y compresión, y lo que falta es gasolina.',
    how: ['Mejor que lo haga alguien con experiencia o el taller.', 'Se rocía un chorro corto en la entrada de aire (después del filtro de aire), nunca cerca de cables calientes.', 'Se da arranque enseguida.'],
    need: 'Spray de arranque y alguien con experiencia', time: '10 minutos', care: 'Es muy inflamable. Nunca sobre el escape ni con el motor caliente.',
    a: [['Explota y se apaga', 'R_gasolina'], ['No explota nada', 'chispa']],
  },
  chispa: {
    t: 'Prueba de chispa: ¿salta chispa en una bujía?',
    how: ['La hace el taller con un probador de chispa en el cable de una bujía.', 'También puede mirar las bujías: si salen mojadas de gasolina, llega gasolina y falta chispa.'],
    need: 'Taller (probador de chispa)', time: '15 minutos',
    a: [['No hay chispa', 'R_chispa'], ['Hay chispa', 'final']],
  },
  final: {
    t: 'Hay chispa. ¿Llega gasolina con presión? (prueba con manómetro)',
    how: ['El taller conecta un manómetro en la manguera que llega al riel de inyectores.', 'Guía: unos 3,5 a 4,2 bar (medido en otro auto con el mismo motor; no es el dato oficial).', 'Cerca de cero al dar contacto es falla segura.'],
    need: 'Taller (manómetro)', time: '20 minutos',
    a: [['Baja o nula', 'R_gasolina'], ['Normal', 'R_compresion']],
  },
};

const RESULTS = {
  R_gasolina: {
    t: 'No llega gasolina con presión', lvl: 'Lo más probable en tu caso',
    why: 'La bomba puede sonar y no empujar, o el colador del tanque y el filtro de la línea pueden estar tapados por la goma de la gasolina de 2025–2026.',
    do: ['Pide la medición de presión con manómetro para confirmarlo (guía 3,5–4,2 bar, sin confirmar).', 'Cambia el filtro de gasolina de la línea: es lo más barato.', 'Si sigue baja, que bajen la bomba (bajo el asiento trasero) y miren el colador y si hay goma en el tanque.', 'Si la bomba no da presión con todo limpio, se cambia la bomba. Verifica el número de la tuya antes de comprar.', 'Si la goma llegó a los inyectores, que los limpien con ultrasonido o los cambien.', 'Guarda las piezas viejas y la factura: si el taller confirma que fue la gasolina, pregunta si el seguro de YPFB sigue recibiendo casos.'],
    cost: 'Talleres bolivianos citaron en 2025: reparación por gasolina mala Bs 500–1.000; bomba Bs 2.000 o más; inyectores Bs 500–2.500.',
    links: [['#sim3d?s=combustible', '🧊 Simulación del combustible'], ['#gasolina', '⛽ Gasolina en Bolivia'], ['#caso', '🧩 Lo aprendido de tu falla']],
  },
  R_correa: {
    t: 'Correa dentada cortada o saltada', lvl: 'Grave: no gires más el motor', bad: true,
    why: 'Sin correa, las válvulas no se mueven y el motor no puede arrancar. Las fuentes no coinciden en si este motor dobla válvulas; por precaución, trátalo como si sí.',
    do: ['No des más arranques y no lo remolques en cambio para hacerlo arrancar.', 'Llévalo al taller en grúa, o remolcado en punto muerto.', 'Que cambien el kit completo: correa y tensor. En el 1.4 Evo hacen falta herramientas para trabar el volante y el árbol de levas.', 'Después, que midan la compresión de los 4 cilindros para saber si hay válvulas dobladas.'],
    cost: 'Referencia en Brasil (2026): kit R$ 200–350 más R$ 150–300 de mano de obra; reparar la culata, R$ 2.500–5.000. No hay precios bolivianos publicados.',
    links: [['#sim3d?s=motor', '🧊 Simulación: correa cortada'], ['#sim3d?s=auto&h=correa', '🧊 Dónde está la correa']],
  },
  R_chispa: {
    t: 'Falta chispa', lvl: 'Segundo sospechoso',
    why: 'Con la bobina muerta la computadora sigue inyectando, así que el consumo del tablero sube igual.',
    do: ['Que revisen el conector de la bobina: si está reseco o flojo, puede recalentarla.', 'Que midan la bobina (una pieza con cables para los 4 cilindros) y los cables de bujía.', 'Revisa el relé principal: es barato y explicó otros casos de “gira y no arranca”.', 'Si tiene alarma no original, que revisen que no esté cortando la bobina.', 'Aprovecha y cambia las bujías si están gastadas: NGK ZKR8B10 o Bosch YR6LEU.'],
    cost: 'Pide cotización; la bobina y los cables suelen costar menos que la bomba.',
    links: [['#sim3d?s=auto&h=bujias', '🧊 Dónde está la bobina'], ['#manual', '📘 Cómo leer una bujía']],
  },
  R_rotacion: {
    t: 'La computadora no ve girar el motor', lvl: 'Poco probable si el consumo subía',
    why: 'Sin la señal del sensor del cigüeñal no hay chispa ni inyección.',
    do: ['Lee el código: P0335 o P0336 lo confirman.', 'Que revisen el sensor del cigüeñal, su conector y la rueda dentada que lee.', 'Revisa el fusible F18 (10 A, alimentación del módulo).'],
    cost: 'Pide cotización del sensor; el escáner confirma antes de cambiar.',
    links: [['#obd', '🔌 Lector OBD2'], ['#fusibles', '⚡ Fusibles']],
  },
  R_compresion: {
    t: 'Hay chispa y gasolina, pero no arranca', lvl: 'Revisión mecánica',
    why: 'Si no falta chispa ni gasolina, lo que falta es compresión: correa saltada uno o más dientes, o válvulas dañadas.',
    do: ['No sigas dando arranque.', 'Que el taller revise la puesta a punto de la correa y mida la compresión de los 4 cilindros.'],
    cost: 'Depende de lo que encuentren; pide diagnóstico antes de autorizar el arreglo.',
    links: [['#sim3d?s=motor', '🧊 Simulación del motor']],
  },
  R_inmo: {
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
    t: 'La bomba no recibe corriente', lvl: 'Taller',
    why: 'Con el fusible bien, queda el relé, el cableado o la bomba misma.',
    do: ['Que el taller pruebe el relé de la bomba.', 'Que mida si llegan 12 V al conector de la bomba al dar contacto.', 'Si llega corriente y no gira, se cambia la bomba.'],
    cost: 'Cambio de bomba: Bs 2.000 o más (talleres bolivianos, 2025).',
    links: [['#sim3d?s=combustible', '🧊 Simulación del combustible']],
  },
  R_bateria: {
    t: 'Batería débil o bornes sucios', lvl: 'Eléctrico',
    why: 'Si el motor gira lento, la batería no da suficiente fuerza. Con menos de 10 V la computadora y la bomba pueden fallar.',
    do: ['Mira los bornes: si hay polvo blanco o verde, límpialos y ajústalos.', 'Mide el arranque con la herramienta de sonido.', 'Carga la batería o pide que la midan. Al desconectarla, saca primero el negativo.'],
    cost: 'Limpiar bornes no cuesta nada; una batería nueva sí.',
    links: [['#sonido', '🎙️ Medir el arranque'], ['#sim3d?s=arranque', '🧊 Simulación del arranque'], ['#camara', '📷 Mirar los bornes']],
  },
  R_clic: {
    t: 'Batería muy baja, borne suelto o motor de arranque', lvl: 'Eléctrico',
    why: 'Un clic sin giro suele ser falta de corriente o el motor de arranque.',
    do: ['Revisa que los bornes estén firmes y limpios.', 'Si las luces del tablero se apagan al dar arranque, es la batería.', 'Si la batería está bien, que revisen el motor de arranque y su relé.'],
    cost: 'Pide cotización según lo que encuentren.',
    links: [['#sim3d?s=auto&h=bateria', '🧊 Dónde está la batería'], ['#camara', '📷 Mirar los bornes']],
  },
};

// Tu caso: lo que ya contaste. El recorrido se detiene en el primer paso que todavía no hiciste.
const MY_CASE = [['inicio', 'Gira normal'], ['llave', 'Se apaga normal'], ['bomba', 'Sí, zumba']];
const KEY = 'uno-asistente-v1';

export function mount(el) {
  let path = []; // [[stepId, answerLabel, nextId]]
  try { path = JSON.parse(localStorage.getItem(KEY)) || []; } catch { path = []; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(path)); } catch { /* sin almacenamiento */ } };
  const current = () => (path.length ? path[path.length - 1][2] : 'inicio');

  function loadMyCase() {
    path = [];
    let id = 'inicio';
    for (const [sid, label] of MY_CASE) { const a = STEPS[sid].a.find((x) => x[0] === label); path.push([sid, label, a[1]]); id = a[1]; }
    save(); render(true);
    return id;
  }

  function stepHTML(id) {
    const s = STEPS[id];
    return `<div class="card step" id="cur">
      <span class="pill">Paso ${path.length + 1}</span>
      <h2 style="margin:.4rem 0">${s.t}</h2>
      ${s.why ? `<p class="small">💡 ${s.why}</p>` : ''}
      <h4 style="margin:.5rem 0 .2rem">Cómo verificarlo</h4>
      <ol class="small">${s.how.map((h) => `<li>${h}</li>`).join('')}</ol>
      <p class="small"><b>Necesitas:</b> ${s.need} · <b>Tiempo:</b> ${s.time}</p>
      ${s.care ? `<p class="small"><span class="pill warn">Cuidado</span> ${s.care}</p>` : ''}
      ${s.fig ? `<details open><summary><b>Ver dibujos: dónde está y cómo se ve</b></summary>${s.fig()}</details>` : ''}
      ${s.links ? `<div class="row">${s.links.map(([h, t]) => `<a class="btn small" href="${h}">${t}</a>`).join('')}</div>` : ''}
      <h4 style="margin:.7rem 0 .3rem">¿Qué viste?</h4>
      <div class="answers">${s.a.map(([t], i) => `<button class="btn" data-a="${i}">${t}</button>`).join('')}</div>
    </div>`;
  }
  function resultHTML(id) {
    const r = RESULTS[id];
    return `<div class="card step" id="cur" style="border-left-color:${r.bad ? '#e8483f' : r.ok ? '#3fbf7f' : '#f2b84b'}">
      <span class="pill ${r.bad ? 'bad' : r.ok ? 'ok' : 'warn'}">${r.lvl}</span>
      <h2 style="margin:.4rem 0">${r.t}</h2>
      <p>${r.why}</p>
      <h4 style="margin:.5rem 0 .2rem">Qué hacer, en este orden</h4>
      <ol>${r.do.map((d) => `<li>${d}</li>`).join('')}</ol>
      <p class="small"><b>Costo:</b> ${r.cost}</p>
      <div class="row">${r.links.map(([h, t]) => `<a class="btn small" href="${h}">${t}</a>`).join('')}</div>
      <p class="muted small">Es una guía razonada, no un diagnóstico medido. Si un escáner muestra un código concreto, ese código manda.</p>
    </div>`;
  }

  function render(scroll) {
    const cur = current();
    const isRes = cur.startsWith('R_');
    const done = path.map(([sid, label], i) => `<li><button class="btn small" data-back="${i}" title="Volver a este paso">↩</button> ${STEPS[sid].t} <b>→ ${label}</b></li>`).join('');
    const total = 8, pct = Math.min(100, Math.round((isRes ? total : path.length) / total * 100));
    el.innerHTML = `
      <h1>🔑 No arranca: te guío paso a paso</h1>
      <div class="card small">Empieza por lo más barato y fácil. En cada paso te digo qué revisar y cómo, y al final qué hacer. <b>Mientras no descartes la correa dentada, no lo remolques en cambio para hacerlo arrancar.</b> Si la luz roja de aceite se prendió <b>mientras andaba, antes</b> de apagarse, no des arranque y revisa el nivel. Si se prendió justo al apagarse, es normal.</div>
      <div class="row">
        <button class="btn ${path.length ? '' : 'primary'}" id="myCase">▶️ Seguir con mi caso</button>
        ${path.length ? '<button class="btn small" id="restart">↺ Empezar de cero</button>' : ''}
      </div>
      <div style="height:8px;background:#0c0f12;border-radius:4px;overflow:hidden;margin:.5rem 0"><div style="height:100%;width:${pct}%;background:${isRes ? '#3fbf7f' : '#4b9dff'}"></div></div>
      ${done ? `<details ${path.length <= 4 ? 'open' : ''}><summary>Lo que ya revisaste (${path.length})</summary><ol class="list-plain small">${done}</ol></details>` : ''}
      ${isRes ? resultHTML(cur) : stepHTML(cur)}
      <div class="disclaimer">Esta guía ayuda a ordenar las pruebas. No reemplaza a un mecánico. Antes de tocar el motor, apágalo y quita la llave.</div>`;
    el.querySelectorAll('[data-a]').forEach((b) => b.onclick = () => {
      const s = STEPS[cur], [label, next] = s.a[+b.dataset.a];
      path.push([cur, label, next]); save(); render(true);
    });
    el.querySelectorAll('[data-back]').forEach((b) => b.onclick = () => { path = path.slice(0, +b.dataset.back); save(); render(true); });
    const r = el.querySelector('#restart'); if (r) r.onclick = () => { path = []; save(); render(true); };
    el.querySelector('#myCase').onclick = () => loadMyCase();
    if (scroll) { const c = el.querySelector('#cur'); if (c && c.scrollIntoView) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  }
  render(false);
  return () => {};
}

export const _test = { STEPS, RESULTS, MY_CASE };

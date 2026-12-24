// Guía interactiva basada en los manuales de uso del Fiat Uno (ediciones IV/2011 y VII/2012)
// que Pablo compartió. Todo está resumido con palabras propias; no se copia el texto ni las imágenes.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const W2020 = '<span class="pill warn" title="Puede haber cambiado en tu 2020">⚠️ verificar en 2020</span>';
const BOL = '<span class="pill ok">versión Bolivia</span>';

export const WHEEL_STEPS = [
    'Detén el auto en suelo firme y plano, pon freno de mano y primera o reversa. Prende las balizas y coloca el triángulo.',
    'Saca el repuesto, el gato y las herramientas del baúl, bajo la alfombra.',
    'Afloja una vuelta los 4 tornillos de la rueda con el auto todavía en el suelo.',
    'Coloca el gato en la marca del zócalo más cercana a la rueda, con su ranura bien encajada, sobre suelo plano.',
    'Sube el auto hasta que la rueda se despegue unos centímetros. Nunca te metas debajo del auto apoyado en el gato.',
    'Saca los tornillos y la rueda. Monta el repuesto y pon primero el tornillo más cercano a la válvula.',
    'Pon el resto de los tornillos, baja el auto y apriétalos en cruz.',
    'Guarda la rueda pinchada sujeta en su lugar. Vuelve a revisar el apriete a los 100 km y repara el neumático pronto.',
  ];

// ---------- Tablas de datos ----------
const ENGINE = [
  ['Código del motor', '327A0B8 (el manual lo indica para Perú, Bolivia, Ecuador y Colombia; en otros mercados 327A055)', true],
  ['Tipo', '1.4 de 8 válvulas, 4 cilindros en línea, ciclo Otto'],
  ['Diámetro × carrera', '72,0 × 84,0 mm'],
  ['Cilindrada', '1.368,3 cm³'],
  ['Relación de compresión', '10,7:1 en la versión para Bolivia (12,35:1 en la otra)', true],
  ['Potencia', '80 cv (58,9 kW) a 6.250 rpm en la versión para Bolivia; 85 cv a 5.750 rpm en la otra', true],
  ['Torque', '11,5 kgfm (115 N·m) a 4.000 rpm en la versión para Bolivia; 121,6 N·m a 3.500 rpm en la otra', true],
  ['Ralentí', '815 ± 50 rpm'],
  ['Inyección', 'Magneti Marelli IAW7GF, secuencial indirecta, con encendido digital integrado'],
  ['Bujías', 'NGK ZKR8B10 o Bosch YR6LEU'],
  ['Bomba de gasolina', 'Eléctrica'],
  ['Distribución', 'Botadores hidráulicos (un ruido de válvulas los primeros segundos en frío es normal)'],
  ['CO en ralentí', 'Menos de 0,3 %'],
  ['Consumo máximo de aceite aceptado', 'Hasta 400 ml cada 1.000 km'],
  ['Gasolina', 'Sin plomo, de 95 octanos (RON) o más'],
];

const CAPACITIES = [
  ['Tanque de gasolina', '48 L', 'La luz de reserva se enciende con 5,5 a 7,5 L'],
  ['Aceite del motor con filtro', '2,70 L', 'Semisintético SAE 15W-40, norma API SM y Fiat 9.55535-G2'],
  ['Refrigerante', '5,2 L (5,3 L con aire acondicionado)', 'Mitad refrigerante orgánico tipo OAT rojo y mitad agua pura. No mezclar con el verde'],
  ['Caja de cambios y diferencial', '2,0 L', 'Aceite SAE 80W EP, norma API GL-4'],
  ['Dirección hidráulica', '0,9 L', 'Aceite tipo Dexron II'],
  ['Líquido de frenos', '0,45 L (0,43 L con ABS)', 'Sintético DOT 4'],
  ['Lavaparabrisas', '2,3 L', 'Agua con un 25 % de limpiador de vidrios'],
];

const ELECTRIC = [
  ['Sistema', '12 V, negativo a masa'],
  ['Batería', '50 Ah; 60 Ah con aire acondicionado'],
  ['Alternador', '90 A; 110 A con aire acondicionado'],
  ['Motor de arranque', '0,9 kW'],
  ['Luz de batería', 'Puede quedar encendida hasta 2,5 s después de arrancar mientras el alternador se autodiagnostica'],
];

const CHASSIS = [
  ['Caja', '5 marchas + reversa. Relaciones: 1ª 4,273 · 2ª 2,238 · 3ª 1,444 · 4ª 1,029 · 5ª 0,872 (Way) · R 3,909'],
  ['Diferencial (Way)', '4,357 (61/14 dientes)'],
  ['Embrague', 'Monodisco en seco, mando mecánico'],
  ['Frenos (Way)', 'Disco sólido adelante con pinza flotante, tambor atrás, doble circuito en diagonal, ABS opcional'],
  ['Suspensión', 'McPherson adelante (el Way con barra estabilizadora), eje de torsión atrás'],
  ['Dirección', 'Diámetro de giro 9,8 m. Vueltas de volante: 2,77 hidráulica, 4,02 mecánica'],
  ['Alineación delantera (Way)', 'Camber 0° ± 30′ · Cáster 2° 50′ ± 30′ (1° 50′ con dirección mecánica) · Convergencia −1 ± 1 mm'],
  ['Alineación trasera (Way)', 'Camber −45′ ± 30′ · Convergencia 4,6 ± 2,0 mm'],
  ['Llanta y neumático (Way)', '5,5 × 14″ con 175/70 R14 88H, sin cámara'],
];

const BODY = [
  ['Peso en orden de marcha (Way)', '940 kg', true],
  ['Carga útil', '400 kg, con el conductor'],
  ['Remolque sin freno', '400 kg'],
  ['Largo / ancho / alto (Way)', '3.770 / 1.656 / 1.555 mm', true],
  ['Distancia entre ejes', '2.376 mm'],
  ['Baúl', '280 L; 689 L con el asiento trasero plegado'],
  ['Pendiente máxima en 1ª a plena carga', '34 %'],
  ['Velocidad máxima (Way)', '163 km/h en la versión para Bolivia (165 en la otra)', true],
];

const SPEEDS = [['1ª', 37.9], ['2ª', 72.3], ['3ª', 112.1], ['4ª', 157.3], ['5ª', 163], ['R', 41.4]];
const SHIFT = [['1ª → 2ª', 14.8], ['2ª → 3ª', 28.2], ['3ª → 4ª', 43.8], ['4ª → 5ª', 61.4]];

// Plan de mantenimiento: el manual lo publica solo para Argentina y la extracción de texto perdió
// las columnas. Aquí se cuentan las marcas en una tabla de 10.000 a 180.000 km.
const PLAN = [
  { t: 'Cambio de aceite del motor y su filtro', every: 10, n: 'O cada 12 meses, lo que ocurra primero. A la mitad del intervalo si el uso es severo.' },
  { t: 'Cambio del filtro de aire', every: 10, n: 'Antes si andas por caminos de tierra.' },
  { t: 'Revisar neumáticos, alineación y rotación', every: 10 },
  { t: 'Revisar pastillas de freno delanteras', every: 10, n: 'Se cambian si tienen menos de 5 mm.' },
  { t: 'Completar niveles de líquidos', every: 10 },
  { t: 'Mirar carrocería por debajo, mangueras, fuelles y retenes', every: 10 },
  { t: 'Mirar correas de accesorios', every: 10 },
  { t: 'Revisar luces, escobillas, cinturones y cierres', every: 10 },
  { t: 'Revisar inyección y encendido con escáner', every: 20 },
  { t: 'Medir emisiones de escape', every: 20 },
  { t: 'Revisar el juego de los botadores', every: 20 },
  { t: 'Cambiar el filtro antipolen', every: 20, n: 'O cada 12 meses.' },
  { t: 'Revisar el recorrido del freno de mano', every: 20 },
  { t: 'Revisar zapatas de freno traseras', every: 30 },
  { t: 'Cambiar el filtro de gasolina', every: 40, approx: true, n: 'Revísalo antes si el motor se ahoga o pierde fuerza.' },
  { t: 'Cambiar bujías y revisar cables', every: 40, approx: true },
  { t: 'Revisar el nivel de aceite de la caja', every: 40, approx: true },
  { t: 'Revisar la correa dentada (distribución)', every: 60, offset: 30, approx: true, n: 'Con caminos de tierra, cada 20.000 km.' },
  { t: 'Cambiar la correa dentada (distribución)', every: 60, approx: true, n: 'Y cada 3 años con uso severo o cada 5 años aunque no llegue a los km.' },
  { t: 'Cambiar el líquido de frenos', every: 60, approx: true, n: 'O cada 2 años, lo que ocurra primero.' },
  { t: 'Revisar el sistema antievaporación y la tapa del tanque', every: 60, approx: true },
  { t: 'Limpiar la ventilación del cárter (blow-by)', every: 60, approx: true },
];

// Luces del tablero: lo que agrega el manual.
export const MANUAL_LIGHTS = {
  freno: 'Al dar contacto se enciende y se apaga al soltar el freno de mano. Si se enciende andando, falta líquido de frenos: detente. Puedes probar la luz apretando la tapa del depósito de líquido con el contacto dado.',
  airbag: 'Debe apagarse unos segundos después de dar contacto. Si parpadea después de estar 4 s fija, la propia luz tiene una falla.',
  bateria: 'Puede tardar hasta 2,5 s en apagarse después de arrancar. Si queda encendida, el alternador no carga.',
  aceite: 'Si se enciende andando, apaga el motor en cuanto sea seguro.',
  temp: 'Con indicador digital: “TEMP” parpadea en la 7ª barra y “STOP” en la 8ª. Si se enciende andando, detente con el motor en marcha y algo acelerado para que circule el agua; si no se apaga en 2 a 3 minutos, apágalo y pide ayuda. No abras el depósito en caliente.',
  motor: 'Si queda encendida o se enciende andando, puedes seguir sin exigir el motor, pero ve al taller pronto: usarlo mucho así puede dañarlo. El módulo guarda la falla aunque desaparezca.',
  llave: 'Al dar contacto debe parpadear una vez y apagarse. Si queda fija junto con la de motor, el auto no reconoce la llave: vuelve a STOP, luego a MAR, y si sigue, prueba con la otra llave.',
  abs: 'Los frenos siguen funcionando sin ABS. Si se encienden la de ABS y la de freno juntas, falla el EBD y las ruedas traseras pueden bloquearse antes: maneja con mucho cuidado.',
  gasolina: 'Se enciende con 5,5 a 7,5 L. Si la escala del nivel parpadea completa, el indicador tiene una falla.',
  cinturon: 'Parpadea 10 s al dar contacto en algunas versiones, aunque el cinturón esté puesto.',
};

// ---------- Temas (con palabras propias) ----------
const TOPICS = [
  // Si no arranca
  { g: 'arranque', t: 'Cómo dar arranque según el manual', k: 'arrancar encender llave embrague', b: `
    <ol class="list-plain"><li>Freno de mano puesto y cambio en neutro.</li><li>Pisa el embrague a fondo, sin acelerar.</li><li>Gira la llave a AVV y suéltala cuando el motor arranque.</li><li>Si no arranca, vuelve la llave a STOP antes de intentar otra vez: el conmutador no deja repetir sin pasar por STOP.</li><li>Con el motor caliente, deja la llave unos segundos en MAR antes de arrancar para que la bomba llene el sistema.</li></ol>
    <p class="small">El auto tiene catalizador: no lo arranques empujando, remolcando ni en bajada, porque la gasolina puede llegar al catalizador y dañarlo.</p>` },
  { g: 'arranque', t: 'Interruptor de corte de gasolina por choque', v3d: '#sim3d?s=auto&h=inercial', w: true, k: 'inercial bomba corte golpe choque pulsador no arranca', b: `
    <div class="card alert small" style="margin:0 0 .6rem">Revísalo primero si el motor se apagó y no vuelve a arrancar: es gratis y toma un minuto.</div>
    <p>Algunas versiones traen un interruptor que corta la bomba de gasolina cuando detecta un golpe fuerte. El manual lo ubica abajo, junto al marco de la puerta del lado del pasajero, o en otras versiones bajo el tablero del lado del conductor, cerca de los pedales.</p>
    <p>Cuando se activa: el motor se apaga, puede aparecer un aviso, las puertas se desbloquean y la luz de techo queda prendida unos 15 minutos.</p>
    <p><b>Para reactivarlo:</b> revisa que no huela a gasolina ni haya goteo debajo del auto ni en el motor. Si todo está seco, aprieta el botón del interruptor.</p>
    <p class="small">Si al dar contacto se escucha la bomba, es menos probable que el interruptor esté activado, pero conviene descartarlo. Tu 2020 puede no tenerlo o tenerlo en otro lugar.</p>` },
  { g: 'arranque', t: 'Llave codificada (Fiat Code)', k: 'inmovilizador llave chip code card duplicado', b: `
    <p>Cada llave tiene un chip. Al dar contacto, la luz de la llave parpadea una vez si el auto la reconoce. Si queda encendida junto con la de motor, el motor no arranca.</p>
    <ul class="list-plain"><li>Vuelve a STOP y luego a MAR. Si sigue, prueba con la otra llave.</li><li>Las llaves no deben recibir golpes fuertes: el chip se daña.</li><li>Para sacar una copia lleva todas las llaves y la tarjeta Code Card al taller: se pueden grabar hasta 8 llaves y las que no lleves dejan de funcionar.</li><li>Guarda la Code Card fuera del auto y anota su número.</li></ul>` },
  { g: 'arranque', t: 'Arrancar con batería prestada (cables)', v3d: '#sim3d?s=arranque', k: 'bateria descargada cables puente auxiliar', b: `
    <ol class="list-plain"><li>Usa una batería de igual o algo mayor capacidad.</li><li>Une los bornes positivos (+) de las dos baterías con un cable.</li><li>Une los negativos (−) con el otro cable.</li><li>Arranca el motor.</li><li>Quita los cables en orden inverso.</li></ol>
    <p class="small">Nunca uses un cargador de baterías para arrancar: puede dañar los módulos del motor. Si no arranca tras varios intentos, no insistas. No acerques llamas ni hagas chispas cerca de la batería.</p>` },
  { g: 'arranque', t: 'Después de desconectar la batería', k: 'acelerador drive by wire batería desconectar aprende', b: `
    <p>El acelerador es electrónico. Si se desconecta la batería, el módulo pierde la posición del pedal y el auto queda sin acelerador unos 40 segundos mientras la vuelve a aprender.</p>
    <p>Los primeros kilómetros el motor puede funcionar algo distinto mientras el módulo se reajusta. No desconectes la batería con el motor en marcha.</p>` },

  // Mantenimiento
  { g: 'mant', t: 'Revisiones cada 500 km o antes de un viaje', k: 'niveles revisar viaje aceite agua frenos', b: `
    <p>Revisa y completa si hace falta:</p><div id="tripChecklist"></div>` },
  { g: 'mant', t: 'Consejos generales de taller (de otro Uno)', k: 'bujía bujias color hollín batería borne correa culata consejos taller', b: `
    <p class="small muted">Vienen del manual de taller del Uno europeo de 1983–1995 que compartiste. Es otro auto (motores 903, FIRE 999/1108, 1301 y 1372), así que sus medidas, capacidades, torques y fusibles <b>no sirven</b> para tu 2020. Aquí quedan solo los consejos que valen para cualquier motor.</p>
    <h4>Cómo leer una bujía</h4>
    <div style="display:flex;flex-wrap:wrap;gap:.4rem"><div style="text-align:center;flex:1;min-width:110px"><svg viewBox="0 0 60 120" width="60" height="120"><rect x="22" y="2" width="16" height="30" rx="3" fill="#e9e6df"/><rect x="18" y="32" width="24" height="16" fill="#9aa2aa"/><polygon points="16,48 44,48 44,62 16,62" fill="#b8c0c8"/><rect x="20" y="62" width="20" height="30" fill="#8d949b"/><g stroke="#6d747b"><line x1="20" y1="64" x2="40" y2="66"/><line x1="20" y1="68" x2="40" y2="70"/><line x1="20" y1="72" x2="40" y2="74"/><line x1="20" y1="76" x2="40" y2="78"/><line x1="20" y1="80" x2="40" y2="82"/><line x1="20" y1="84" x2="40" y2="86"/><line x1="20" y1="88" x2="40" y2="90"/></g><path d="M25 92 L35 92 L33 104 L27 104 Z" fill="#c9a27a"/><circle cx="30" cy="106" r="2.5" fill="#a07850"/><path d="M38 92 L38 112 L28 112" stroke="#6d747b" stroke-width="3" fill="none"/></svg><div class="small"><b>Tostada o gris</b><br>Normal (dato general, no del manual)</div></div><div style="text-align:center;flex:1;min-width:110px"><svg viewBox="0 0 60 120" width="60" height="120"><rect x="22" y="2" width="16" height="30" rx="3" fill="#e9e6df"/><rect x="18" y="32" width="24" height="16" fill="#9aa2aa"/><polygon points="16,48 44,48 44,62 16,62" fill="#b8c0c8"/><rect x="20" y="62" width="20" height="30" fill="#8d949b"/><g stroke="#6d747b"><line x1="20" y1="64" x2="40" y2="66"/><line x1="20" y1="68" x2="40" y2="70"/><line x1="20" y1="72" x2="40" y2="74"/><line x1="20" y1="76" x2="40" y2="78"/><line x1="20" y1="80" x2="40" y2="82"/><line x1="20" y1="84" x2="40" y2="86"/><line x1="20" y1="88" x2="40" y2="90"/></g><path d="M25 92 L35 92 L33 104 L27 104 Z" fill="#f4f4f0"/><circle cx="30" cy="106" r="2.5" fill="#ffffff"/><path d="M38 92 L38 112 L28 112" stroke="#6d747b" stroke-width="3" fill="none"/></svg><div class="small"><b>Blanca y limpia</b><br>Mezcla pobre o bujía muy caliente</div></div><div style="text-align:center;flex:1;min-width:110px"><svg viewBox="0 0 60 120" width="60" height="120"><rect x="22" y="2" width="16" height="30" rx="3" fill="#e9e6df"/><rect x="18" y="32" width="24" height="16" fill="#9aa2aa"/><polygon points="16,48 44,48 44,62 16,62" fill="#b8c0c8"/><rect x="20" y="62" width="20" height="30" fill="#8d949b"/><g stroke="#6d747b"><line x1="20" y1="64" x2="40" y2="66"/><line x1="20" y1="68" x2="40" y2="70"/><line x1="20" y1="72" x2="40" y2="74"/><line x1="20" y1="76" x2="40" y2="78"/><line x1="20" y1="80" x2="40" y2="82"/><line x1="20" y1="84" x2="40" y2="86"/><line x1="20" y1="88" x2="40" y2="90"/></g><path d="M25 92 L35 92 L33 104 L27 104 Z" fill="#1d1d1d"/><circle cx="30" cy="106" r="2.5" fill="#111"/><path d="M38 92 L38 112 L28 112" stroke="#6d747b" stroke-width="3" fill="none"/></svg><div class="small"><b>Negra seca (hollín)</b><br>Mezcla rica</div></div><div style="text-align:center;flex:1;min-width:110px"><svg viewBox="0 0 60 120" width="60" height="120"><rect x="22" y="2" width="16" height="30" rx="3" fill="#e9e6df"/><rect x="18" y="32" width="24" height="16" fill="#9aa2aa"/><polygon points="16,48 44,48 44,62 16,62" fill="#b8c0c8"/><rect x="20" y="62" width="20" height="30" fill="#8d949b"/><g stroke="#6d747b"><line x1="20" y1="64" x2="40" y2="66"/><line x1="20" y1="68" x2="40" y2="70"/><line x1="20" y1="72" x2="40" y2="74"/><line x1="20" y1="76" x2="40" y2="78"/><line x1="20" y1="80" x2="40" y2="82"/><line x1="20" y1="84" x2="40" y2="86"/><line x1="20" y1="88" x2="40" y2="90"/></g><path d="M25 92 L35 92 L33 104 L27 104 Z" fill="#2a2418"/><circle cx="30" cy="106" r="2.5" fill="#4a3a10"/><path d="M38 92 L38 112 L28 112" stroke="#6d747b" stroke-width="3" fill="none"/></svg><div class="small"><b>Negra y aceitosa</b><br>Motor gastado, además de mezcla rica</div></div></div>
    <ul class="list-plain small"><li>No limpies las bujías con cepillo o lija: la punta se daña fácil. Si están feas, cámbialas (las del manual de tu auto: NGK ZKR8B10 o Bosch YR6LEU).</li><li>Si hay que ajustar la separación, se dobla solo el electrodo de afuera, nunca el del centro.</li><li>Puedes mirarlas con la cámara del celular en el modo bujía. <a href="#camara">📷 Cámara</a></li></ul>
    <h4>Batería</h4>
    <ul class="list-plain small"><li>Para sacarla: primero el borne negativo (negro), y al volver a ponerla, el negativo al final.</li><li>Antes de enchufar un cargador a la red, desconecta los dos cables de la batería.</li><li>Bornes limpios y con una capa fina de vaselina para que no se sulfaten.</li><li>Si el líquido baja seguido, puede ser una fuga o el alternador cargando de más.</li></ul>
    <h4>Correa dentada y culata</h4>
    <ul class="list-plain small"><li>El fabricante recomienda poner una correa nueva cada vez que se saca la vieja, aunque se vea bien.</li><li>La tensión de la correa la debe comprobar un taller con su herramienta; a ojo es solo aproximado.</li><li>La culata se saca solo con el motor frío.</li><li>La silicona de juntas necesita al menos una hora antes de tocar aceite o refrigerante.</li></ul>
    <p class="small muted">Fuente S13. Resumido con palabras propias.</p>` },
  { g: 'mant', t: 'Cómo medir el aceite', v3d: '#sim3d?s=auto&h=aceite', k: 'varilla aceite nivel medir', b: `
    <ul class="list-plain"><li>Auto en terreno plano, motor caliente, unos 10 minutos después de apagarlo.</li><li>El nivel debe quedar entre MIN y MAX en la varilla. De MIN a MAX hay cerca de 1 litro.</li><li>Nunca pases de MAX. Usa el mismo tipo de aceite que ya tiene.</li><li>Después de agregar, haz andar el motor unos segundos, apágalo y vuelve a medir.</li></ul>` },
  { g: 'mant', t: 'Refrigerante y otros líquidos', v3d: '#sim3d?s=auto&h=refrigerante', k: 'agua refrigerante coolant frenos dirección lavaparabrisas', b: `
    <ul class="list-plain"><li><b>Refrigerante:</b> se mide con el motor frío; no debe bajar de MIN. Se completa con mitad refrigerante orgánico rojo (OAT) y mitad agua pura. No uses el verde ni lo mezcles. El sistema trabaja con presión: no abras la tapa en caliente.</li><li><b>Dirección hidráulica:</b> con el motor frío, entre MIN y MAX. Si baja seguido, hay una fuga. No mantengas el volante girado a tope.</li><li><b>Frenos:</b> solo DOT 4. Es corrosivo para la pintura. Cámbialo cada 2 años porque absorbe humedad.</li><li><b>Lavaparabrisas:</b> 75 % agua y 25 % limpiador.</li></ul>` },
  { g: 'mant', t: 'Uso severo: cambiar antes', k: 'severo tierra polvo ciudad taxi', b: `
    <p>El manual pide cambiar el aceite a la mitad del intervalo si el auto se usa sobre todo en estas condiciones:</p>
    <ul class="list-plain"><li>Caminos con polvo o tierra (también el filtro de aire a la mitad).</li><li>Viajes cortos de menos de 7 a 8 km.</li><li>Mucho tiempo en ralentí o a baja velocidad (taxi, reparto) o largos periodos parado.</li><li>Arrastrando un remolque.</li></ul>
    <p>Fuera del plan, cada 2 años: líquido de frenos y refrigerante.</p>` },
  { g: 'mant', t: 'Si recorres menos de 10.000 km al año', k: 'anual revision poco uso', b: `
    <p>El manual sugiere una revisión anual: neumáticos, luces, escobillas, pastillas, mangueras, carga de batería, correas y niveles, más cambio de aceite, filtro de aceite y filtro antipolen.</p>` },
  { g: 'mant', t: 'Batería: cómo cuidarla', v3d: '#sim3d?s=auto&h=bateria', k: 'bateria cargar sulfatada', b: `
    <ul class="list-plain"><li>Es de bajo mantenimiento: normalmente no necesita agua.</li><li>Si pasa mucho tiempo bajo el 50 % de carga se sulfata y cuesta arrancar.</li><li>Para cargarla: desconecta los bornes y cárgala lento, con poca corriente, cerca de 24 horas, en un lugar ventilado.</li><li>Los accesorios conectados directo a la batería no deberían consumir más de 0,6 mA por cada Ah (unos 30 mA en una de 50 Ah).</li></ul>` },
  { g: 'mant', t: 'Aire acondicionado', k: 'aire acondicionado olor filtro r134a', b: `
    <ul class="list-plain"><li>Para evitar mal olor, una vez por semana apaga el aire y pon la calefacción 5 a 10 minutos antes de estacionar.</li><li>En invierno, enciéndelo al menos una vez al mes unos 10 minutos.</li><li>Usa gas R134a; el R12 no es compatible.</li><li>Cambia el filtro antipolen más seguido si estacionas bajo árboles o andas en polvo.</li></ul>` },
  { g: 'mant', t: 'Si el auto quedará parado más de un mes', k: 'guardar parado inactivo', b: `
    <ul class="list-plain"><li>Lugar cubierto y seco, con una marcha puesta y el freno de mano suelto.</li><li>Desconecta la batería (primero el negativo) y revisa su carga cada mes; cárgala si baja de 12,5 V.</li><li>Infla los neumáticos 0,5 bar más de lo normal.</li><li>No vacíes el sistema de refrigeración. Deja las ventanas apenas abiertas y cúbrelo con una tela que respire.</li></ul>` },

  // Emergencias
  { g: 'emerg', t: 'Cambiar una rueda pinchada', v3d: '#sim3d?s=rueda', k: 'rueda pinchada gato crique repuesto cambiar', stepper: WHEEL_STEPS },
  { g: 'emerg', t: 'Si una luz no funciona', k: 'lampara foco ampolleta luz quemada', b: `
    <p>Antes de cambiar una lámpara, revisa su fusible y que los contactos no estén sulfatados. Las halógenas se tocan solo por el metal; si tocas el vidrio, límpialo con alcohol.</p>
    <table><thead><tr><th>Luz</th><th>Lámpara</th></tr></thead><tbody>
    <tr><td>Altas / bajas</td><td>H4 (60/55 W)</td></tr><tr><td>Antinieblas</td><td>H1 55 W</td></tr>
    <tr><td>Giro delantero y trasero</td><td>PY21W 21 W</td></tr><tr><td>Posición delantera</td><td>5 W</td></tr>
    <tr><td>Posición y freno trasero</td><td>P21/5W</td></tr><tr><td>Reversa</td><td>P21W 21 W</td></tr>
    <tr><td>Patente</td><td>W5W 5 W</td></tr><tr><td>Luz interior</td><td>C10W 10 W</td></tr><tr><td>Guantera</td><td>C5W 5 W</td></tr>
    <tr><td>Tercera luz de freno</td><td>LED (cambio en taller)</td></tr></tbody></table>` },
  { g: 'emerg', t: 'Levantar o remolcar el auto', v3d: '#sim3d?s=auto&h=gato', k: 'gato hidraulico elevador remolque grua', b: `
    <ul class="list-plain"><li>Con gato de taller: por el zócalo lateral, en las marcas. Nunca por la parte trasera ni por la suspensión.</li><li>Con elevador de brazos: en las zonas marcadas, con tacos de goma o madera si hace falta.</li><li>Para remolcarlo, el manual recomienda siempre una grúa.</li></ul>` },
  { g: 'emerg', t: 'En caso de accidente', k: 'accidente choque heridos', b: `
    <ul class="list-plain"><li>Apaga el motor, prende balizas y pon el triángulo. Llama a emergencias.</li><li>Si huele a gasolina, nadie fuma. Para un incendio usa extintor, arena o tierra, nunca agua.</li><li>No muevas a un herido salvo peligro de fuego o caída; si hay que hacerlo, mantén su cabeza y cuerpo alineados.</li><li>Después de un choque, deja la llave en STOP para no descargar la batería y revisa el interruptor de corte de gasolina.</li></ul>` },

  // Uso diario
  { g: 'uso', t: 'Posiciones de la llave', k: 'llave stop mar avv park', b: `
    <table><tbody><tr><td><b>STOP</b></td><td>Motor apagado; la llave sale. Algunos equipos siguen funcionando.</td></tr>
    <tr><td><b>MAR</b></td><td>Contacto: todo el sistema eléctrico funciona. No la dejes así con el motor apagado.</td></tr>
    <tr><td><b>AVV</b></td><td>Arranque.</td></tr><tr><td><b>PARK</b></td><td>Motor apagado con luces de estacionamiento; se llega apretando un botón.</td></tr></tbody></table>` },
  { g: 'uso', t: 'Al cargar gasolina', k: 'gasolina tanque tapa octanos estacion', b: `
    <ul class="list-plain"><li>Solo sin plomo, de 95 octanos o más.</li><li>Quita la llave mientras cargas: también evita que el indicador marque mal.</li><li>La tapa es hermética; no la cambies por otra de otro tipo.</li><li>Si la tapita del tanque no abre, hay una cuerda de emergencia en el lado derecho del baúl.</li><li>Si el auto estaba inclinado, el indicador puede tardar unos 2 minutos en actualizarse.</li></ul>` },
  { g: 'uso', t: 'Pantalla, mantenimiento y computadora de viaje', k: 'display menu trip consumo autonomia', b: `
    <ul class="list-plain"><li>Desde 2.000 km antes de la revisión, la pantalla avisa cuántos km o días faltan.</li><li>En las versiones con computadora de viaje, el botón MODE/TRIP muestra en orden: distancia, consumo instantáneo, consumo promedio, autonomía, velocidad promedio y tiempo de viaje. Una presión larga los pone a cero.</li><li>La autonomía se calcula con el consumo de los últimos 5 minutos.</li></ul>` },
  { g: 'uso', t: 'Consejos de manejo del manual', k: 'manejar conducir montaña bajada apagar motor', b: `
    <ul class="list-plain"><li>Nunca bajes pendientes con el motor apagado o en neutro: pierdes el freno motor, el servofreno y la dirección asistida.</li><li>En bajadas largas usa marchas cortas para no recalentar los frenos.</li><li>Apaga el motor en ralentí; acelerar antes de apagar no sirve. Tras un viaje exigente, déjalo en ralentí unos minutos.</li><li>Con ABS, en una frenada fuerte se siente vibrar el pedal: sigue pisando.</li><li>No lleves bidones de gasolina dentro del auto.</li></ul>` },
  { g: 'uso', t: 'Dónde están los números del auto', v3d: '#sim3d?s=auto&h=numeros', k: 'chasis vin motor numero placa pintura', b: `
    <ul class="list-plain"><li><b>Chasis:</b> etiquetas en el guardabarros delantero derecho y en el marco de la puerta delantera derecha; grabado en el piso bajo el asiento delantero derecho (y en los vidrios en algunos mercados).</li><li><b>Motor:</b> grabado en el bloque, lado derecho. Ahí puedes confirmar si es 327A0B8.</li><li><b>Pintura:</b> placa en el lateral interno de la puerta delantera izquierda.</li></ul>` },
];

const GROUPS = [['todo', 'Todo'], ['arranque', '🔑 No arranca'], ['mant', '🛠️ Mantenimiento'], ['emerg', '🚨 Emergencias'], ['uso', '🚗 Uso diario'], ['datos', '📋 Datos']];
const TRIP_ITEMS = ['Presión y estado de los neumáticos, también el repuesto', 'Nivel de aceite del motor', 'Nivel de refrigerante', 'Nivel de líquido de frenos', 'Nivel de líquido de la dirección hidráulica', 'Nivel del lavaparabrisas', 'Estado del filtro de aire', 'Luces y escobillas'];

const table = (rows, cols = 2) => `<table><tbody>${rows.map((r) => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}${r[2] === true ? ' ' + W2020 : ''}</td>${cols === 3 ? `<td class="small muted">${esc(r[2] || '')}</td>` : ''}</tr>`).join('')}</tbody></table>`;

function dataTopics() {
  return [
    { g: 'datos', t: 'Motor (versión para Bolivia)', v3d: '#sim3d?s=motor', k: 'motor potencia torque ralenti bujias compresion codigo', b: `${BOL}${table(ENGINE)}<p class="note">El manual da 80 cv para Bolivia, pero la ficha colombiana del 2020 dice 86 hp. Puede haber cambios entre años: el código grabado en el bloque lo confirma.</p>` },
    { g: 'datos', t: 'Capacidades y líquidos', k: 'aceite litros refrigerante capacidad tanque frenos caja', b: `<table><thead><tr><th>Qué</th><th>Cantidad</th><th>Tipo</th></tr></thead><tbody>${CAPACITIES.map((r) => `<tr><td>${esc(r[0])}</td><td><b>${esc(r[1])}</b></td><td class="small">${esc(r[2])}</td></tr>`).join('')}</tbody></table><p class="note">Datos del manual 2011–2012. Confirma tipo de aceite y refrigerante en el taller para tu 2020.</p>` },
    { g: 'datos', t: 'Presión de neumáticos', k: 'presion neumaticos llantas psi bar inflar', b: `<div id="tirePressure"></div>` },
    { g: 'datos', t: 'Sistema eléctrico', k: 'bateria alternador amperios arranque', b: table(ELECTRIC) },
    { g: 'datos', t: 'Caja, frenos, suspensión y alineación', k: 'caja relaciones diferencial frenos suspension alineacion camber', b: table(CHASSIS) },
    { g: 'datos', t: 'Pesos, medidas y rendimiento', k: 'peso medidas baul velocidad maxima', b: `${table(BODY)}
      <h3>Velocidad máxima por marcha (Way)</h3><table><tbody>${SPEEDS.map(([m, v]) => `<tr><td>${m}</td><td>${String(v).replace('.', ',')} km/h</td></tr>`).join('')}</tbody></table>
      <h3>Cuándo cambiar para gastar menos</h3><table><tbody>${SHIFT.map(([m, v]) => `<tr><td>${m}</td><td>${String(v).replace('.', ',')} km/h</td></tr>`).join('')}</tbody></table>` },
    { g: 'mant', t: 'Plan de mantenimiento por kilometraje', v3d: '#sim3d?s=auto&h=correa', k: 'plan mantenimiento km kilometraje correa dentada filtro bujias', b: `<div id="planTool"></div>` },
  ];
}

export const TOPIC_INDEX = () => [...dataTopics(), ...TOPICS].map((t) => ({ t: t.t, k: t.k || '' }));

export function mount(el) {
  const all = [...dataTopics(), ...TOPICS];
  el.innerHTML = `
    <h1>Manual del Uno, en fácil</h1>
    <div class="card small">Resumen con palabras propias de los manuales de uso del Fiat Uno 1.4 (ediciones de abril de 2011 y julio de 2012) que compartiste. Cubren el Uno Way 1.4 e incluyen la versión para Bolivia. Tu auto es 2020: lo marcado con ${W2020} pudo cambiar. Los dos manuales dicen lo mismo en lo técnico; el de 2012 agrega la computadora de viaje y el interruptor de corte de gasolina.</div>
    <input id="mq" type="search" placeholder="Buscar: aceite, fusible, presión, correa, llave…" aria-label="Buscar en el manual">
    <div class="row" id="mg" style="margin:.6rem 0">${GROUPS.map(([k, n], i) => `<button class="btn small${i ? '' : ' on'}" data-g="${k}">${n}</button>`).join('')}</div>
    <div id="mlist"></div>
    <p id="mnone" class="muted" hidden>No encontré ese tema. Prueba con otra palabra o revisa la sección Fusibles o Luces del tablero.</p>`;
  const $ = (s) => el.querySelector(s);
  const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  $('#mlist').innerHTML = all.map((t, i) => `
    <details class="mt" data-i="${i}" data-g="${t.g}" data-s="${esc(norm(t.t + ' ' + (t.k || '') + ' ' + (t.b || '').replace(/<[^>]+>/g, ' ') + ' ' + (t.stepper || []).join(' ')))}">
      <summary>${esc(t.t)}${t.w ? ' ' + W2020 : ''}</summary>
      <div class="mbody">${t.v3d ? `<a class="btn small" href="${t.v3d}" style="margin-bottom:.5rem">🧊 Ver en 3D</a>` : ''}${t.stepper ? `<div class="stepper" data-steps='${esc(JSON.stringify(t.stepper))}'></div>` : t.b}</div>
    </details>`).join('');

  let group = 'todo';
  const filter = () => {
    const q = norm($('#mq').value.trim());
    let shown = 0;
    el.querySelectorAll('.mt').forEach((d) => {
      const ok = (group === 'todo' || d.dataset.g === group) && (!q || q.split(/\s+/).every((w) => d.dataset.s.includes(w)));
      d.hidden = !ok; if (ok) shown++;
      if (q && ok) d.open = true;
    });
    $('#mnone').hidden = shown > 0;
  };
  $('#mq').oninput = filter;
  const q0 = new URLSearchParams(location.hash.split('?')[1] || '').get('q');
  if (q0) { $('#mq').value = q0; setTimeout(filter, 0); }
  el.querySelectorAll('#mg [data-g]').forEach((b) => b.onclick = () => {
    group = b.dataset.g; el.querySelectorAll('#mg button').forEach((x) => x.classList.toggle('on', x === b)); filter();
  });

  // Presión de neumáticos interactiva
  const tp = $('#tirePressure');
  if (tp) {
    tp.innerHTML = `
      <div class="row"><button class="btn small on" data-load="media">Media carga</button><button class="btn small" data-load="plena">Carga completa</button><button class="btn small" data-hot="1">Neumáticos calientes</button></div>
      <div class="row" style="margin-top:.5rem"><div class="stat"><small>Delanteros</small><span class="big-num" id="tpF"></span></div><div class="stat"><small>Traseros</small><span class="big-num" id="tpR"></span></div><div class="stat"><small>Repuesto</small><span class="big-num">32</span><small>psi (2,2 bar)</small></div></div>
      <p class="small" id="tpNote"></p>
      <p class="small muted">Medidas en frío, cada dos semanas y antes de viajes, incluido el repuesto. Neumático del Way: 175/70 R14 88H. Desgaste en los bordes = falta aire; en el centro = exceso. ${W2020} Compara con la etiqueta de tu puerta.</p>`;
    let load = 'media', hot = false;
    const upd = () => {
      const psi = (load === 'media' ? 28 : 32) + (hot ? 4 : 0);
      const bar = ((load === 'media' ? 1.9 : 2.2) + (hot ? 0.3 : 0)).toFixed(1).replace('.', ',');
      $('#tpF').innerHTML = `${psi}<small> psi · ${bar}</small>`; $('#tpR').innerHTML = `${psi}<small> psi · ${bar}</small>`;
      $('#tpNote').textContent = hot ? 'Con los neumáticos calientes la presión sube unas 4 psi: no saques aire caliente.' : load === 'media' ? 'Para uso normal con hasta 2 o 3 personas.' : 'Con el auto lleno o con equipaje.';
      tp.querySelectorAll('[data-load]').forEach((b) => b.classList.toggle('on', b.dataset.load === load));
      tp.querySelector('[data-hot]').classList.toggle('on', hot);
    };
    tp.querySelectorAll('[data-load]').forEach((b) => b.onclick = () => { load = b.dataset.load; upd(); });
    tp.querySelector('[data-hot]').onclick = () => { hot = !hot; upd(); };
    upd();
  }

  // Plan de mantenimiento con deslizador
  const pt = $('#planTool');
  if (pt) {
    pt.innerHTML = `
      <label>¿Qué servicio toca? Mueve hasta el kilometraje de la revisión</label>
      <input type="range" id="km" min="10" max="180" step="10" value="60">
      <div class="row" style="justify-content:space-between"><b id="kmv"></b><span class="small muted">10.000 a 180.000 km</span></div>
      <div id="planOut"></div>
      <p class="note">El manual publica este plan solo para Argentina y pide ver el suplemento de cada país. El texto del PDF perdió las columnas, así que los marcados con ≈ son aproximados (contamos cuántas veces aparecen). Confirma con tu taller, sobre todo la correa dentada.</p>`;
    const upd = () => {
      const k = +pt.querySelector('#km').value;
      pt.querySelector('#kmv').textContent = `${(k * 1000).toLocaleString('es-BO')} km`;
      const due = PLAN.filter((p) => ((k - (p.offset || 0)) % p.every === 0) && k >= (p.offset || p.every));
      pt.querySelector('#planOut').innerHTML = `<ul class="list-plain">${due.map((p) => `<li>${p.approx ? '≈ ' : ''}${esc(p.t)}${p.n ? `<div class="small muted">${esc(p.n)}</div>` : ''}</li>`).join('')}</ul>`;
    };
    pt.querySelector('#km').oninput = upd; upd();
  }

  // Lista de revisión antes de viajar (se guarda en el celular)
  const tc = $('#tripChecklist');
  if (tc) {
    const KEY = 'uno-checklist-viaje';
    let st; try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { st = {}; }
    tc.innerHTML = TRIP_ITEMS.map((t, i) => `<label class="row" style="color:var(--text);margin:.3rem 0"><input type="checkbox" data-c="${i}" style="width:auto" ${st[i] ? 'checked' : ''}> ${esc(t)}</label>`).join('') + '<button class="btn small" id="tcReset">Desmarcar todo</button>';
    tc.querySelectorAll('[data-c]').forEach((c) => c.onchange = () => { st[c.dataset.c] = c.checked; try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* sin almacenamiento */ } });
    tc.querySelector('#tcReset').onclick = () => { st = {}; localStorage.removeItem(KEY); tc.querySelectorAll('[data-c]').forEach((c) => c.checked = false); };
  }

  // Pasos uno por uno
  el.querySelectorAll('.stepper').forEach((s) => {
    const steps = JSON.parse(s.dataset.steps); let i = 0;
    const draw = () => {
      s.innerHTML = `<div class="step"><span class="pill">Paso ${i + 1} de ${steps.length}</span><p style="font-size:1.05rem">${esc(steps[i])}</p></div>
        <div class="meter" style="margin:.4rem 0"><i style="width:${(i + 1) / steps.length * 100}%"></i></div>
        <div class="row"><button class="btn small" data-p ${i ? '' : 'disabled'}>← Anterior</button><button class="btn small primary" data-n ${i < steps.length - 1 ? '' : 'disabled'}>Siguiente →</button></div>`;
      s.querySelector('[data-p]').onclick = () => { i--; draw(); };
      s.querySelector('[data-n]').onclick = () => { i++; draw(); };
    };
    draw();
  });
  return () => {};
}

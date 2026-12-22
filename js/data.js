// Datos del Fiat Uno Way 2020 1.4 Evo.
// Regla: cada dato lleva su fuente (ids de SOURCES). Si no se pudo confirmar, se dice.

export const SOURCES = {
  S1: { t: 'Autocosmos Colombia: ficha del Fiat Uno 1.4L Way (2020)', u: 'https://www.autocosmos.com.co/catalogo/2020/fiat/uno/14l-way/164983' },
  S2: { t: 'Autoblog Uruguay: prueba del Fiat Uno Way 1.4 (dic. 2015)', u: 'https://www.autoblog.com.uy/2015/12/prueba-fiat-uno-way-14-semi-full.html' },
  S3: { t: 'Oficina Brasil: la mecánica Fire es confiable pero requiere cuidados (2012)', u: 'https://oficinabrasil.com.br/noticia/avaliacao-do-reparador/mecanica-fire-e-confiavel-economica-e-de-manutencao-simples-mas-requer-cuidados' },
  S4: { t: 'Oficina Brasil: nuevo Uno Evolution 1.4 con start-stop (jul. 2015)', u: 'https://oficinabrasil.com.br/noticia/em-breve-na-sua-oficina/novo-fiat-uno-evolution-1-4-flex-com-sistema-start-stop' },
  S5: { t: 'Oficina Brasil: cambio de correa dentada del Uno Fire 1.0 Evo (ago. 2015)', u: 'https://oficinabrasil.com.br/noticia/consultor-ob/desvendados-os-segredos-para-a-substituicao-da-correia-dentada-do-novo-fiat-uno-fire-1-0-evo' },
  S6: { t: 'Opinautos: diagrama de fusibles Novo Uno 2010 (según manual 2010)', u: 'https://www.opinautos.com/fiat/uno/info/fusibles/2010/novo-uno' },
  S7: { t: 'Los Tiempos: YPFB identifica causas de la gasolina desestabilizada (12 may. 2026)', u: 'https://www.lostiempos.com/actualidad/economia/20260512/ypfb-identifica-causas-gasolina-desestabilizada-da-cerrada-crisis' },
  S8: { t: 'La Gaceta: nafta en mal estado en Bolivia, más de 10.000 vehículos dañados (19 mar. 2026)', u: 'https://www.lagaceta.com.ar/nota/1128864/mundo/nafta-mal-estado-bolivia-mas-10000-vehiculos-danados.html' },
  S9: { t: 'Oficina Brasil: control electrónico del sistema de combustible y diagnóstico', u: 'https://oficinabrasil.com.br/noticia/consultor-ob/controle-eletronico-do-sistema-de-combustivel-funcionamento-componentes-e-diagnostico' },
  S10: { t: 'Opinautos: qué aceite lleva el Uno (tabla por año)', u: 'https://www.opinautos.com/fiat/uno/guias/lubricacion' },
  S11: { t: 'Los Tiempos: cómo acceder al seguro por gasolina desestabilizada (11 feb. 2026)', u: 'https://www.lostiempos.com/actualidad/economia/20260211/conozca-como-acceder-al-seguro-que-se-brindara-gasolina-desestabilizada' },
  S12: { t: 'Los Tiempos: YPFB garantiza combustible sin riesgo para motores (6 may. 2026)', u: 'https://www.lostiempos.com/actualidad/economia/20260506/ypfb-garantiza-combustible-riesgo-motores' },
};

// Ficha técnica. "nota" explica diferencias entre fuentes.
export const SPECS = [
  { g: 'Motor', items: [
    { k: 'Motor', v: 'Fire Evo 1.4 de 8 válvulas, 4 cilindros en línea, un árbol de levas a la cabeza con variador de fase', s: ['S2', 'S4'] },
    { k: 'Cilindrada', v: '1.368 cc', s: ['S2'], nota: 'Autocosmos (S1) dice 1.386 cc; lo más probable es un error de tipeo. Confírmalo en tu título o en la placa del motor.' },
    { k: 'Potencia', v: '85 a 86 cv (a 5.500–5.750 rpm)', s: ['S1', 'S2'], nota: 'Uruguay 2015: 85 cv a 5.500 rpm. Colombia 2020: 86 hp a 5.750 rpm.' },
    { k: 'Torque', v: '122 N·m a 3.500 rpm', s: ['S1', 'S2'] },
    { k: 'Combustible', v: 'Gasolina', s: ['S1'] },
    { k: 'Inyección', v: 'Electrónica multipunto secuencial, acelerador electrónico (drive by wire)', s: ['S1', 'S3'] },
    { k: 'Gestión del motor', v: 'Familia Magneti Marelli IAW (en los motores Fire)', s: ['S3'], nota: 'El artículo habla de la familia Fire en general; el módulo exacto de tu 2020 no está confirmado.' },
    { k: 'Orden de encendido', v: '1-3-4-2', s: ['S3'] },
    { k: 'Encendido', v: 'Bobina estática de chispa perdida: cilindros 1-4 y 2-3 en pareja', s: ['S3'] },
    { k: 'Sensor de rotación', v: 'Rueda fónica de 60-2 dientes', s: ['S3'] },
    { k: 'Al dar arranque', v: 'Todos los inyectores inyectan juntos; por encima de unas 1.200 rpm pasa a secuencial', s: ['S3'] },
    { k: 'Relé principal', v: 'El módulo lo mantiene encendido unos 30 s después de quitar el contacto', s: ['S3'] },
  ]},
  { g: 'Transmisión y chasis', items: [
    { k: 'Caja', v: 'Manual de 5 velocidades, tracción delantera', s: ['S1', 'S2'] },
    { k: 'Neumáticos', v: '175/70 R14', s: ['S1'] },
    { k: 'Frenos', v: 'Discos adelante, tambor atrás, con ABS y EBD', s: ['S1'] },
    { k: 'Suspensión', v: 'McPherson adelante, eje rígido atrás', s: ['S1'] },
    { k: 'Dirección', v: 'Hidráulica', s: ['S1'] },
  ]},
  { g: 'Medidas y capacidades', items: [
    { k: 'Tanque de gasolina', v: '48 litros', s: ['S1', 'S2'] },
    { k: 'Largo / ancho / alto', v: '3.820 / 1.656 / 1.555 mm', s: ['S1'], nota: 'Autoblog (S2) da 3.810 mm de largo (versión anterior).' },
    { k: 'Distancia entre ejes', v: '2.376 mm', s: ['S1', 'S2'] },
    { k: 'Altura libre al piso', v: '190 mm', s: ['S1', 'S2'] },
    { k: 'Peso', v: '1.004 kg', s: ['S1', 'S2'] },
    { k: 'Carga útil', v: '400 kg', s: ['S1'] },
    { k: 'Baúl', v: '290 L (690 L con asientos abatidos)', s: ['S1'] },
    { k: 'Aceite de motor', v: 'Unos 3 litros (familia Fire)', s: ['S3'], nota: 'Dato para la familia Fire en general. Verifica siempre con la varilla: entre MIN y MAX.' },
    { k: 'Tipo de aceite', v: '15W-40 figura para Unos 2011–2014', s: ['S10'], nota: 'No se encontró la especificación oficial para el 2020. Revisa el manual o la tapa del aceite.' },
    { k: 'Refrigerante', v: 'No confirmado', s: [], nota: 'No se encontró capacidad ni tipo de refrigerante en fuentes confiables. Usa el que indique el manual o el depósito.' },
    { k: 'Presión de gasolina', v: 'No confirmada', s: ['S9'], nota: 'No se encontró el valor oficial. Pide al taller que la compare con el manual de servicio. En un caso publicado de una Strada, menos de 1,5 bar era muy bajo.' },
    { k: 'Presión de neumáticos', v: 'No confirmada', s: [], nota: 'Mírala en la etiqueta del marco de la puerta o de la tapa del tanque.' },
  ]},
  { g: 'Rendimiento', items: [
    { k: 'Velocidad máxima', v: '165 a 170 km/h', s: ['S1', 'S2'] },
    { k: '0 a 100 km/h', v: '11,1 a 11,8 s', s: ['S1', 'S2'] },
    { k: 'Consumo medido en prueba', v: '8 L/100 km ciudad, 5,4 ruta, 7,2 mixto', s: ['S2'], nota: 'Medición de la revista en Uruguay, no dato oficial.' },
    { k: 'Fabricación', v: 'Planta de Betim, Minas Gerais, Brasil', s: ['S2'] },
  ]},
];

export const VERSION_NOTE = 'En Brasil el Uno 2020 se vendía con motores Firefly 1.0 y 1.3. El Uno Way 1.4 Evo a gasolina siguió en mercados de exportación como Colombia (ficha 2020) y Uruguay. No encontré una ficha oficial boliviana; los datos vienen de esas fichas y de talleres brasileños.';

export const MAINTENANCE = [
  { item: 'Aceite y filtro de aceite', cada: 'Máximo 5.000 km según talleres', s: ['S3'], nota: 'Es recomendación de taller. Tu manual puede dar otro intervalo.' },
  { item: 'Regulación de válvulas', cada: 'Preventiva cada 30.000 km', s: ['S3'], nota: 'Las pastillas de reglaje son muy finas en el Evo; una válvula sin holgura puede quedar trabada (S4).' },
  { item: 'Correa dentada (distribución)', cada: 'No confirmado para 1.4. Referencia del 1.0 Evo: 50.000–60.000 km', s: ['S5'], nota: 'Si se corta, el motor se apaga y luego gira pero no arranca. Pregunta en el taller cuándo se cambió por última vez.' },
  { item: 'Catalizador', cada: 'Revisar desde 70.000 km (la eficiencia cae desde 50.000 km)', s: ['S3'] },
  { item: 'Refrigerante (agua + aditivo)', cada: 'Cambiar con regularidad; sin intervalo confirmado', s: ['S3'], nota: 'No cambiarlo puede dañar la bomba de agua.' },
  { item: 'Filtro de polen (A/C)', cada: 'Cada 6 meses según uso', s: ['S3'] },
  { item: 'Embrague', cada: 'Suele cambiarse cerca de 70.000 km según un taller', s: ['S4'] },
  { item: 'Reset de autoadaptación', cada: 'Después de cada mantenimiento del motor, con escáner', s: ['S3'] },
  { item: 'Filtro de gasolina', cada: 'Sin intervalo confirmado', s: [], nota: 'Con la gasolina de 2025–2026 en Bolivia conviene revisarlo antes de lo normal.' },
];

export const COMMON_FAILURES = [
  { t: 'Potenciómetro del pedal del acelerador', sint: 'Falta de aceleración o ralentí que sube y baja', s: ['S3'] },
  { t: 'Cuerpo de mariposa motorizado', sint: 'Se rompen dientes de los engranajes plásticos: el auto no acelera', s: ['S3'] },
  { t: 'Bobina de encendido', sint: 'Bujías muy gastadas o con mucha luz sobrecargan la bobina; falla en pares 1-4 o 2-3', s: ['S3'] },
  { t: 'Inyectores', sint: 'Chorro deformado o goteo; con gasolina con gomas se tapan. Limpiar a veces no basta', s: ['S3', 'S7'] },
  { t: 'Sensor MAP / temperatura de aire', sint: 'Modo de emergencia: el motor queda fijo cerca de 1.300–1.400 rpm', s: ['S3'] },
  { t: 'Sensor de rotación', sint: 'Fallas o apagado total del motor; sin su señal no arranca', s: ['S3'] },
  { t: 'Vacío bajo', sint: 'Suele venir de la culata; muchas veces se arregla regulando válvulas', s: ['S3'] },
  { t: 'Retenes del motor', sint: 'Fugas de aceite frecuentes por los dos retenes', s: ['S3'] },
  { t: 'Bomba de agua', sint: 'Se daña si no se cambia el refrigerante', s: ['S3'] },
  { t: 'Válvula trabada (motor Evo)', sint: 'Falta de holgura por pastillas de reglaje muy finas', s: ['S4'] },
  { t: 'Batería débil', sint: 'Si baja de 10 V al dar arranque, el módulo puede fallar', s: ['S3'] },
];

// Fusibles según el manual 2010 (Opinautos). Pueden cambiar en tu 2020.
export const FUSES = [
  ['F01', 'MAXI 20A', 'Llave de contacto / arranque', true],
  ['F04', 'MAXI 30A', 'Válvulas del ABS'],
  ['F05', 'MAXI 40A', 'Bomba del ABS'],
  ['F06', 'MAXI 30A', 'Electroventilador del radiador, 1ª velocidad'],
  ['F07', 'MAXI 40A', 'Electroventilador del radiador, 2ª velocidad'],
  ['F08', 'ATO 20A', 'Desempañador trasero'],
  ['F09', 'MINI 30A', 'Alimentación de luces altas y bajas'],
  ['F10', 'MINI 15A', 'Bocina'],
  ['F11', 'MINI 15A', 'Válvula del cánister'],
  ['F15', 'MINI 20A', 'Limpiaparabrisas y bomba lavador'],
  ['F16', 'MINI 10A', 'Inyección electrónica, antinieblas, desempañador, tablero', true],
  ['F17', 'MINI 10A', 'Sonda lambda', true],
  ['F18', 'MINI 10A', 'Alimentación permanente del módulo del motor', true],
  ['F19', 'MINI 7.5A', 'Compresor del A/C'],
  ['F20', 'MINI 30A', 'Limpiaparabrisas y bomba lavador'],
  ['F21', 'MINI 15A', 'Bomba de gasolina', true],
  ['F22', 'MINI 20A', 'Inyectores y bobina de encendido', true],
  ['F23', 'MINI 20A', 'Cierre centralizado'],
  ['F24', 'MINI 7.5A', 'Módulo del ABS'],
  ['F30', 'MINI 15A', 'Faros antiniebla'],
  ['F83', 'MAXI 40A', 'Electroventilador de la caja de aire'],
  ['F84', 'MINI 20A', 'Limpiaparabrisas trasero'],
  ['F85', 'ATO 20A', 'Toma de corriente y encendedor'],
  ['F87', 'MINI 10A', 'Módulos de limpiaparabrisas y vidrios, relé del A/C, luz de retro'],
  ['F102', 'MINI 20A', 'Vidrio delantero izquierdo'],
  ['F103', 'MINI 20A', 'Vidrio delantero derecho'],
  ['F104', 'MINI 15A', 'Radio, conector de diagnóstico, alarma, balizas'],
  ['F105', 'MINI 10A', 'Tablero, desempañadores, luz de techo y guantera'],
  ['F106', 'MINI 7.5A', 'Iluminación de mandos, toma de corriente, ventilación'],
  ['F107', 'MINI 7.5A', 'Módulos de limpiaparabrisas y vidrios'],
  ['F108', 'MINI 10A', 'Radio, alarma, velocímetro'],
  ['F109', 'MINI 15A', 'Bobina del relé de antinieblas'],
  ['F110', 'MINI 10A', 'Luces de freno, direccionales'],
  ['F111', 'MINI 15A', 'Luces altas'],
  ['F112', 'MINI 10A', 'Luz baja derecha'],
  ['F113', 'MINI 5A', 'Posición delantera derecha, trasera izquierda, patente, tablero'],
  ['F114', 'MINI 10A', 'Luz baja izquierda'],
  ['F115', 'MINI 5A', 'Posición delantera izquierda, trasera derecha'],
  ['F116', 'MINI 7.5A', 'Airbag'],
];

// Luces del tablero: significado general de los símbolos estándar.
export const LIGHTS = [
  { id: 'motor', n: 'Falla del motor (check engine)', c: 'ambar', q: 'El módulo guardó un código de falla. Si parpadea, hay fallo de encendido: maneja suave y ve al taller. Pide que lean el código con escáner OBD.' },
  { id: 'aceite', n: 'Presión de aceite', c: 'rojo', q: 'Para el motor en cuanto sea seguro. Revisa el nivel con la varilla. No sigas manejando con esta luz encendida.' },
  { id: 'temp', n: 'Temperatura del motor', c: 'rojo', q: 'El motor se está calentando. Detente, apaga y espera. No abras el depósito del refrigerante en caliente.' },
  { id: 'bateria', n: 'Carga de batería', c: 'rojo', q: 'El alternador no está cargando o la correa de accesorios falló. Te queda poco tiempo de manejo.' },
  { id: 'freno', n: 'Freno de mano / líquido de frenos', c: 'rojo', q: 'Si el freno de mano está suelto y sigue encendida, puede faltar líquido de frenos. Revísalo antes de manejar.' },
  { id: 'abs', n: 'ABS', c: 'ambar', q: 'El ABS está desactivado. Los frenos funcionan, pero las ruedas pueden bloquearse.' },
  { id: 'airbag', n: 'Airbag', c: 'rojo', q: 'El sistema de airbags tiene una falla y podría no funcionar en un choque.' },
  { id: 'gasolina', n: 'Reserva de gasolina', c: 'ambar', q: 'Queda poca gasolina en el tanque.' },
  { id: 'llave', n: 'Inmovilizador / llave', c: 'ambar', q: 'Si queda encendida o parpadea al dar contacto, el auto no reconoce la llave y no arrancará. Prueba con la llave de repuesto.' },
  { id: 'puerta', n: 'Puerta abierta', c: 'rojo', q: 'Alguna puerta o el baúl no cerró bien.' },
  { id: 'cinturon', n: 'Cinturón de seguridad', c: 'rojo', q: 'Alguien no lleva el cinturón abrochado.' },
  { id: 'alta', n: 'Luces altas', c: 'azul', q: 'Tienes las luces altas encendidas.' },
  { id: 'antiniebla', n: 'Antinieblas', c: 'verde', q: 'Los faros antiniebla están encendidos.' },
  { id: 'giro', n: 'Direccionales', c: 'verde', q: 'Si parpadea más rápido de lo normal, hay una ampolleta quemada.' },
];

// Gasolina en Bolivia 2025–2026
export const FUEL_BOLIVIA = {
  resumen: [
    { t: 'Qué pasó', d: 'Gasolina base importada traía diolefinas, compuestos inestables que con el oxígeno forman gomas que dañan inyectores y motores. Además, los tanques estuvieron con niveles bajos en 2023–2025 y al volver a llenarlos desde diciembre de 2025 se removieron sedimentos.', s: ['S7'] },
    { t: 'Cuántos autos', d: 'Al 18 de marzo de 2026, YPFB había recibido más de 10.000 reclamos (10.874 personas).', s: ['S8'] },
    { t: 'Seguro', d: 'En febrero de 2026 se activó un seguro de daños a terceros: un taller autorizado debía comprobar que la gasolina causó el daño y el seguro pagaba la reparación directamente. No se publicaron plazos ni montos.', s: ['S11'] },
    { t: 'Estado actual', d: 'El 6 de mayo de 2026 YPFB dijo que la gasolina que llega es de buena calidad, y el 11 de mayo dio por cerrada la crisis, con aditivos detergentes y antioxidantes y límites más estrictos de gomas.', s: ['S12', 'S7'] },
  ],
  sintomas: [
    'Pérdida de fuerza y tirones al acelerar',
    'Ralentí inestable o motor que se apaga',
    'Arranque difícil o el motor gira y no arranca',
    'Luz de falla del motor encendida',
  ],
  sintomasNota: 'Estos síntomas son los típicos de inyectores, filtro o bomba con gomas o suciedad. Las notas de prensa no detallan síntomas por auto.',
  piezas: [
    { p: 'Filtro de gasolina', d: 'Retiene las gomas y sedimentos. Si se tapa, la bomba suena pero llega poca gasolina.' },
    { p: 'Bomba de gasolina y su prefiltro', d: 'Trabaja forzada con el filtro tapado y puede quemarse. El prefiltro (malla) dentro del tanque también se tapa.' },
    { p: 'Inyectores', d: 'Las gomas tapan los orificios: chorro deformado o goteo. A veces la limpieza no basta y hay que cambiarlos (S3).' },
    { p: 'Tanque', d: 'Puede tener sedimento en el fondo. El taller decide si hay que vaciarlo y lavarlo.' },
  ],
};

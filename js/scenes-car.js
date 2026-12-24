// Escenas 3D del auto completo: mapa de piezas y cambio de rueda.
// Ubicaciones aproximadas y genéricas, para orientarse; confírmalas en tu auto.
import * as THREE from './vendor/three.module.min.js';
import { mat, glass, steel, rubber, plastic, rbox, label, marker, flowParticles, wheel, buildCar, scissorJack } from './sim-helpers.js?v=202612240013';
import { WHEEL_STEPS } from './manual.js?v=202612240013';

export const HOTSPOTS = [
  { id: 'bateria', cat: 'electrico', n: 'Batería', p: [1.58, 0.86, -0.56], d: '12 V, 50 Ah (60 Ah con aire acondicionado) según el manual. Revisa que los bornes estén firmes y sin polvo blanco o verde.', link: ['#manual', 'Cuidados de la batería'] },
  { id: 'fusibles', cat: 'electrico', n: 'Caja de fusibles', p: [1.44, 1.04, -0.42], d: 'En el compartimiento del motor, montada encima de la batería (lado del conductor). Los números están dibujados dentro de la tapa. F21 es la bomba de gasolina y F22 los inyectores y la bobina.', link: ['#fusibles', 'Tabla de fusibles'] },
  { id: 'aceite', cat: 'motor', n: 'Varilla y tapa del aceite', p: [1.52, 1.0, 0.36], d: '2,70 L con filtro. Mide con el auto en plano, 10 minutos después de apagarlo: entre MIN y MAX hay cerca de 1 litro.', link: ['#manual', 'Cómo medir el aceite'] },
  { id: 'refrigerante', cat: 'motor', n: 'Depósito del refrigerante', p: [1.05, 1.06, 0.52], d: 'Se mide con el motor frío. Mitad refrigerante orgánico rojo y mitad agua. No lo abras en caliente.', link: ['#manual', 'Refrigerante y otros líquidos'] },
  { id: 'frenos', cat: 'motor', n: 'Líquido de frenos', p: [1.02, 1.03, -0.5], d: 'DOT 4. Si la luz de freno se enciende andando, falta líquido: detente.', link: ['#tablero', 'Luces del tablero'] },
  { id: 'filtroaire', cat: 'motor', n: 'Filtro de aire', p: [1.28, 1.04, 0.0], d: 'Va dentro de la tapa negra grande que cubre el motor. Cartucho de papel. Cambio cada 10.000 km; antes con polvo o tierra.', link: ['#mantenimiento', 'Mantenimiento'] },
  { id: 'correa', cat: 'motor', n: 'Correa dentada (distribución)', p: [1.3, 0.62, 0.62], d: 'Si se corta, el motor se apaga andando y luego gira pero no arranca. Cambio cerca de cada 60.000 km o 5 años (aproximado).', link: ['#sim3d?s=motor', 'Simulación: correa cortada'] },
  { id: 'bujias', cat: 'motor', n: 'Bujías y bobina', p: [1.18, 0.9, 0.2], d: 'NGK ZKR8B10 o Bosch YR6LEU según el manual. Bobina de chispa perdida: cilindros 1-4 y 2-3 en pareja.', link: ['#sim3d?s=motor', 'Simulación: motor 4 tiempos'] },
  { id: 'inyectores', cat: 'combustible', n: 'Riel e inyectores', p: [1.12, 0.82, -0.05], d: 'Con gasolina con gomas se tapan y el chorro sale deformado o gotea.', link: ['#sim3d?s=combustible', 'Simulación: inyectores'] },
  { id: 'tanque', cat: 'combustible', n: 'Tanque y bomba de gasolina', p: [-0.95, 0.32, 0.0], d: 'Tanque de 48 L bajo el asiento trasero, con la bomba eléctrica y su malla adentro. Al dar contacto, la bomba zumba unos segundos.', link: ['#sim3d?s=combustible', 'Simulación: bomba'] },
  { id: 'filtrogas', cat: 'combustible', n: 'Filtro de gasolina', p: [-0.45, 0.2, 0.42], d: 'Bajo el piso, en la línea que va del tanque al motor. Con la gasolina de 2025–2026 en Bolivia es el primer sospechoso si la bomba suena y no arranca.', link: ['#sim3d?s=combustible', 'Simulación: filtro tapado'] },
  { id: 'inercial', cat: 'combustible', n: 'Interruptor de corte de gasolina', p: [0.48, 0.32, 0.72], alt: [0.78, 0.45, -0.35], d: 'Algunas versiones lo traen. Corta la bomba después de un golpe. El manual lo ubica abajo junto al marco de la puerta del pasajero, o bajo el tablero cerca de los pedales (el segundo punto). Se reactiva con su botón si no huele a gasolina.', link: ['#manual', 'Cómo reactivarlo'] },
  { id: 'obd', cat: 'electrico', n: 'Conector de diagnóstico (OBD)', p: [0.72, 0.62, -0.3], d: 'Aquí se conecta el escáner para leer el código de falla. Ubicación aproximada: bajo el tablero del lado del conductor.', link: ['#obd', 'Abrir el lector OBD2'] },
  { id: 'repuesto', cat: 'emergencia', n: 'Rueda de repuesto, gato y llave', p: [-1.6, 0.55, 0.0], d: 'En el baúl, bajo la alfombra. Infla el repuesto a 32 psi.', link: ['#sim3d?s=rueda', 'Simulación: cambiar una rueda'] },
  { id: 'gato', cat: 'emergencia', n: 'Puntos para el gato', p: [-0.85, 0.22, 0.83], d: 'En el zócalo, cerca de cada rueda, donde hay una marca. Nunca por la parte trasera ni por la suspensión.', link: ['#sim3d?s=rueda', 'Simulación: cambiar una rueda'] },
  { id: 'numeros', cat: 'emergencia', n: 'Número de motor y chasis', p: [1.15, 0.5, 0.45], d: 'El número y código del motor (327A0B8 para Bolivia según el manual) están grabados en el bloque, lado derecho. El chasis está bajo el asiento delantero derecho y en etiquetas de la puerta.', link: ['#manual', 'Dónde están los números'] },
];

const CATS = { motor: '#f2b84b', combustible: '#ff8a3d', electrico: '#4b9dff', emergencia: '#3fbf7f' };

export function carMapScene(scene) {
  const g = new THREE.Group(); scene.add(g);
  const car = buildCar(); g.add(car);
  const U = car.userData;
  // piezas internas
  const inner = new THREE.Group(); g.add(inner);
  const engine = rbox(0.5, 0.42, 0.62, 0.05, mat(0x8a939c, { metalness: 0.7, roughness: 0.4 })); engine.position.set(1.22, 0.6, 0.08); inner.add(engine);
  const head = rbox(0.42, 0.1, 0.58, 0.03, mat(0x2a2e33)); head.position.set(1.22, 0.86, 0.08); inner.add(head);
  const gearbox = rbox(0.4, 0.3, 0.36, 0.06, mat(0x9aa2aa, { metalness: 0.6 })); gearbox.position.set(1.22, 0.5, -0.38); inner.add(gearbox);
  const battery = rbox(0.24, 0.19, 0.17, 0.02, plastic(0x2b2f33)); battery.position.set(1.5, 0.8, -0.45); inner.add(battery);
  const terms = [[-0.05, 0xc0392b], [0.05, 0x222222]].map(([dz, c]) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 10), mat(c)); t.position.set(1.58, 0.905, -0.45 + dz); inner.add(t); return t; });
  const fuse = rbox(0.2, 0.1, 0.16, 0.02, plastic(0x111316)); fuse.position.set(1.46, 0.945, -0.45); inner.add(fuse);
  const airbox = rbox(0.42, 0.1, 0.5, 0.05, plastic(0x23272b)); airbox.position.set(1.28, 0.96, 0.06); inner.add(airbox); // tapa del motor con el filtro de aire
  const coolant = rbox(0.1, 0.16, 0.1, 0.03, mat(0xf2efe6, { roughness: 0.6, metalness: 0 })); coolant.position.set(1.05, 0.92, 0.52);
  const ccap = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 14), mat(0xf2c21b)); ccap.position.set(1.05, 1.015, 0.52); inner.add(ccap); inner.add(coolant);
  const brakeRes = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.08, 14), glass(0xfff3b0, 0.7)); brakeRes.position.set(1.02, 0.92, -0.5);
  const bcap = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.025, 14), mat(0xf2c21b)); bcap.position.set(1.02, 0.97, -0.5); inner.add(bcap);
  const washer = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 14), mat(0x2f8fd6)); washer.position.set(1.62, 0.93, -0.18); inner.add(washer);
  const dip = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.008, 6, 12), mat(0xf2c21b)); dip.position.set(1.52, 0.95, 0.34); inner.add(dip); inner.add(brakeRes);
  const beltCover = rbox(0.36, 0.38, 0.05, 0.03, plastic(0x16191c)); beltCover.position.set(1.25, 0.65, 0.42); inner.add(beltCover);
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.5, 8).rotateX(Math.PI / 2), steel()); rail.position.set(1.08, 0.8, 0.08); inner.add(rail);
  const tank = rbox(0.6, 0.2, 0.9, 0.06, plastic(0x1b1e21)); tank.position.set(-0.95, 0.24, 0); inner.add(tank);
  const pump = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.26, 14), mat(0x4b8ad6)); pump.position.set(-0.95, 0.3, 0); inner.add(pump);
  const fline = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.95, 0.38, 0.12), new THREE.Vector3(-0.75, 0.2, 0.42), new THREE.Vector3(-0.2, 0.18, 0.42), new THREE.Vector3(0.6, 0.2, 0.3), new THREE.Vector3(0.95, 0.5, 0.12), new THREE.Vector3(1.08, 0.8, 0.0)]);
  inner.add(new THREE.Mesh(new THREE.TubeGeometry(fline, 80, 0.012, 6), steel()));
  const ffilter = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.18, 14).rotateZ(Math.PI / 2), mat(0xc9a15a)); ffilter.position.copy(fline.getPointAt(0.3)); inner.add(ffilter);
  const flow = flowParticles(fline, 24, 0.016, 0xffc34d); inner.add(flow.mesh);
  const inertial = rbox(0.06, 0.06, 0.04, 0.01, mat(0xe8483f)); inertial.position.set(0.48, 0.32, 0.68); inner.add(inertial);
  const inertial2 = rbox(0.06, 0.06, 0.04, 0.01, mat(0xe8483f, { transparent: true, opacity: 0.6 })); inertial2.position.set(0.78, 0.45, -0.35); inner.add(inertial2);
  const obdPlug = rbox(0.07, 0.035, 0.03, 0.006, plastic(0x0e0f11)); obdPlug.position.set(0.72, 0.6, -0.3); inner.add(obdPlug);
  const jackPts = [0.75, -0.85].map((x) => { const j = rbox(0.08, 0.02, 0.03, 0.005, mat(0xf2c21b)); j.position.set(x, 0.33, 0.8); inner.add(j); return j; });
  const engineNum = rbox(0.12, 0.05, 0.005, 0.002, mat(0xd9dee3, { metalness: 0.8, roughness: 0.3 })); engineNum.position.set(1.15, 0.52, 0.395); inner.add(engineNum);
  const spare = wheel(); spare.rotation.x = Math.PI / 2; spare.scale.setScalar(0.9); spare.position.set(-1.6, 0.42, 0); inner.add(spare);

  // marcadores
  const markers = [];
  HOTSPOTS.forEach((h, i) => {
    const pts = [h.p, ...(h.alt ? [h.alt] : [])];
    pts.forEach((p) => { const m = marker(i + 1, CATS[h.cat]); m.position.set(...p); m.userData.hot = h.id; g.add(m); markers.push(m); });
  });

  // ---- enfoque de una pieza: vista sin obstáculos, el resto transparente y la pieza iluminada ----
  const TARGETS = {
    bateria: [battery, ...terms], fusibles: [fuse], aceite: [dip, airbox], refrigerante: [coolant, ccap], frenos: [brakeRes, bcap],
    filtroaire: [airbox], correa: [beltCover], bujias: [head], inyectores: [rail], tanque: [tank, pump], filtrogas: [ffilter],
    inercial: [inertial, inertial2], obd: [obdPlug], repuesto: [spare], gato: jackPts, numeros: [engineNum, engine],
  };
  // desde dónde mirar cada pieza (desplazamiento de la cámara respecto de la pieza)
  const VIEWS = {
    bateria: [0.7, 1.0, -0.6], fusibles: [0.7, 1.0, -0.6], aceite: [0.8, 1.0, 0.5], refrigerante: [0.5, 1.0, 0.7], frenos: [0.4, 1.0, -0.8],
    filtroaire: [0.9, 1.0, 0.2], correa: [0.3, 0.35, 1.5], bujias: [0.6, 1.1, 0.4], inyectores: [0.6, 1.0, -0.5], tanque: [0.3, 0.6, 1.8],
    filtrogas: [0.3, 0.45, 1.6], inercial: [0.1, 0.45, 1.4], obd: [-0.4, 0.5, -1.4], repuesto: [-1.3, 1.2, 0.3], gato: [0.2, 0.35, 1.7], numeros: [0.4, 0.5, 1.3],
  };
  const saved = new Map(); let focused = null, glowT = 0;
  const each = (o, fn) => o.traverse((m) => { if (m.isMesh && m.material) [].concat(m.material).forEach((mt) => fn(m, mt)); });
  function clearFocus() {
    saved.forEach((v, mt) => { Object.assign(mt, v); mt.needsUpdate = true; });
    saved.clear(); focused = null;
  }
  function applyFocus(id) {
    clearFocus();
    const tg = new Set(TARGETS[id] || []); if (!tg.size) return;
    focused = { id, meshes: [...tg] };
    const inTarget = (m) => { for (let o = m; o; o = o.parent) if (tg.has(o)) return true; return false; };
    each(g, (m, mt) => {
      if (m.isSprite) return;
      if (!saved.has(mt)) saved.set(mt, { transparent: mt.transparent, opacity: mt.opacity, depthWrite: mt.depthWrite, emissive: mt.emissive ? mt.emissive.clone() : undefined, emissiveIntensity: mt.emissiveIntensity });
      if (inTarget(m)) { mt.transparent = false; mt.opacity = 1; mt.depthWrite = true; if (mt.emissive) mt.emissive.set(0xffb020); }
      else { mt.transparent = true; mt.opacity = Math.min(saved.get(mt).opacity, m.parent === inner || inner === m.parent?.parent ? 0.14 : 0.07); mt.depthWrite = false; }
      mt.needsUpdate = true;
    });
    // la pieza enfocada se dibuja encima de lo transparente
    focused.meshes.forEach((m) => m.traverse((o) => { if (o.isMesh) o.renderOrder = 5; }));
  }

  const CASES = {
    exterior: { n: 'Exterior', cap: 'Un modelo propio con las proporciones de tu Uno Way verde oliva (3,8 m), sin logos. Toca “Ver por dentro” o un número para saber dónde está cada pieza.' },
    dentro: { n: 'Ver por dentro', cap: 'La carrocería se vuelve transparente para mostrar motor, batería, fusibles, tanque y la línea de gasolina. Las ubicaciones son aproximadas: confírmalas en tu auto.' },
    combustible: { n: 'Recorrido de la gasolina', cap: 'La gasolina sale del tanque bajo el asiento trasero, pasa por el filtro bajo el piso y llega al riel de inyectores en el motor. El interruptor de corte (si lo tiene) corta la bomba tras un golpe.' },
  };
  let c = 'exterior', filter = 'todo';
  const setVisual = () => {
    const see = c !== 'exterior';
    U.shell.forEach((m, i) => { m.transparent = see; m.opacity = see ? (i ? 0.25 : 0.18) : 1; m.depthWrite = !see; m.needsUpdate = true; });
    U.glassMat.opacity = see ? 0.15 : 0.75;
    inner.visible = see;
    flow.mesh.visible = c === 'combustible';
    markers.forEach((m) => { const h = HOTSPOTS.find((x) => x.id === m.userData.hot); m.visible = (filter === 'todo' || h.cat === filter) && (c !== 'combustible' || h.cat === 'combustible'); });
  };
  return {
    cases: CASES, tourMs: 8000,
    setCase(k) { clearFocus(); markers.forEach((mk) => { mk.material.opacity = 1; }); c = k; setVisual(); },
    caption: () => CASES[c].cap,
    hud: () => [['Marcadores', `${markers.filter((m) => m.visible).length} piezas`], ['Vista', CASES[c].n]],
    update(dt) {
      if (c === 'combustible') flow.step(dt, () => 0.18);
      if (focused) { glowT += dt; const k = 0.35 + 0.35 * Math.sin(glowT * 4); focused.meshes.forEach((m) => each(m, (_, mt) => { if (mt.emissive) mt.emissiveIntensity = k; })); }
    },
    view(id) { return VIEWS[id] || null; },
    clearFocus() { clearFocus(); setVisual(); markers.forEach((mk) => { mk.material.opacity = 1; }); },
    pickables: markers,
    pick(id) {
      const h = HOTSPOTS.find((x) => x.id === id);
      if (h && c !== 'dentro' && !(c === 'combustible' && h.cat === 'combustible')) this.setCase('dentro');
      if (h) { applyFocus(id); markers.forEach((mk) => { mk.material.opacity = mk.userData.hot === id ? 1 : 0.25; }); }
      return h;
    },
    currentCase: () => c,
    setFilter(f) { filter = f; setVisual(); },
    focus(id) { const h = HOTSPOTS.find((x) => x.id === id); return h ? h.p : null; },
    camera: [3.6, 2.4, 4.2], target: [0, 0.6, 0],
    extra: { cats: CATS, hotspots: HOTSPOTS },
  };
}

// ======================= Cambio de rueda =======================
export function wheelScene(scene) {
  const g = new THREE.Group(); scene.add(g);
  const car = buildCar(); g.add(car);
  const U = car.userData;
  const target = U.wheels[2]; // trasera derecha (lado pasajero)
  const wheelHome = target.position.clone();
  const jack = scissorJack(); jack.position.set(-0.82, -0.9, 1.4); jack.rotation.y = Math.PI / 2; g.add(jack);
  const wrench = new THREE.Group();
  const wr1 = rbox(0.42, 0.022, 0.022, 0.008, steel()); wrench.add(wr1);
  const wr2 = rbox(0.022, 0.022, 0.12, 0.008, steel()); wr2.position.set(0.2, 0, 0.05); wrench.add(wr2);
  wrench.position.set(-1.6, -0.88, 1.5); g.add(wrench);
  const spare = wheel(); spare.position.set(-1.6, -0.6, 1.9); spare.rotation.y = 0; g.add(spare);
  const tri = new THREE.Group();
  const tshape = new THREE.Shape(); tshape.moveTo(-0.22, 0); tshape.lineTo(0.22, 0); tshape.lineTo(0, 0.38); tshape.closePath();
  const hole = new THREE.Path(); hole.moveTo(-0.13, 0.05); hole.lineTo(0.13, 0.05); hole.lineTo(0, 0.27); hole.closePath(); tshape.holes.push(hole);
  tri.add(new THREE.Mesh(new THREE.ExtrudeGeometry(tshape, { depth: 0.02, bevelEnabled: false }), mat(0xff2a1a, { emissive: 0x801008, emissiveIntensity: 0.5 })));
  tri.position.set(-4.2, -0.9, 0.3); tri.rotation.y = Math.PI / 2; g.add(tri);
  const flat = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.02, 6, 30), rubber()); // marca de neumático bajo
  const nums = target.userData.bolts.map((b, i) => { const m = marker([1, 3, 2, 4][i], '#2b5fa8'); m.scale.setScalar(0.09); spare.add(m); m.position.copy(b.position).add(new THREE.Vector3(0, 0, 0.05)); m.visible = false; return m; });
  const hz = [-1, 1].map((s) => { const l = rbox(0.04, 0.08, 0.1, 0.02, mat(0xffa000, { emissive: 0xff8800, emissiveIntensity: 0 })); l.position.set(-1.92, 0.65, s * 0.7); g.add(l); return l; });
  car.position.y = -0.9; // suelo en y = -0.9 (como en las demás escenas)

  const CASES = {};
  WHEEL_STEPS.forEach((t, i) => { CASES['p' + (i + 1)] = { n: `Paso ${i + 1}`, cap: t }; });
  const state = { lift: 0, jackIn: 0, jackH: 0.14, bolt: 0, off: 0, spareIn: 0, tools: 0, tri: 0, store: 0, nums: 0 };
  const TARGETS = [
    { tri: 1 },
    { tri: 1, tools: 1 },
    { tri: 1, tools: 1, bolt: 0.3 },
    { tri: 1, tools: 1, bolt: 0.3, jackIn: 1 },
    { tri: 1, tools: 1, bolt: 0.3, jackIn: 1, lift: 1 },
    { tri: 1, tools: 1, bolt: 1, jackIn: 1, lift: 1, off: 1, spareIn: 1 },
    { tri: 1, tools: 1, bolt: 0, jackIn: 1, lift: 0, off: 1, spareIn: 1, nums: 1 },
    { tri: 0, tools: 0, bolt: 0, jackIn: 0, lift: 0, off: 1, spareIn: 1, store: 1 },
  ];
  let step = 0, t = 0;
  const lerp = (a, b, k) => a + (b - a) * k;
  return {
    cases: CASES, tourMs: 7000,
    setCase(k) { step = +k.slice(1) - 1; },
    caption: () => CASES['p' + (step + 1)].cap,
    hud: () => [['Paso', `${step + 1} de ${WHEEL_STEPS.length}`], ['Auto', state.lift > 0.5 ? 'Levantado' : 'En el suelo']],
    update(dt) {
      t += dt;
      const tg = { lift: 0, jackIn: 0, bolt: 0, off: 0, spareIn: 0, tools: 0, tri: 0, store: 0, nums: 0, ...TARGETS[step] };
      const k = Math.min(1, dt * 2.2);
      Object.keys(tg).forEach((key) => { state[key] = lerp(state[key], tg[key], k); });
      tri.visible = state.tri > 0.05; tri.scale.setScalar(Math.max(0.01, state.tri));
      hz.forEach((l) => { l.material.emissiveIntensity = state.tri > 0.5 && Math.sin(t * 6) > 0 ? 1.4 : 0; });
      // herramientas: del baúl al suelo junto a la rueda
      wrench.position.set(lerp(-1.95, -1.55, state.tools), lerp(-0.4, -0.88, state.tools), lerp(0, 1.25, state.tools));
      wrench.visible = state.tools > 0.03 || step >= 2;
      // gato: entra bajo el zócalo y sube
      jack.position.set(-0.82, -0.9, lerp(1.45, 0.83, state.jackIn));
      const jackTop = 0.14 + state.lift * 0.1 + 0.08 * state.jackIn;
      jack.userData.setHeight(jackTop);
      jack.visible = state.tools > 0.05;
      // auto sube
      car.position.y = -0.9 + state.lift * 0.08;
      // tornillos que se aflojan y salen
      target.userData.bolts.forEach((b, i) => { b.position.z = b.userData.base.z + state.bolt * 0.08; b.rotation.z += dt * (Math.abs(tg.bolt - state.bolt) > 0.02 ? 8 : 0); });
      if (step >= 2 && step <= 6 && Math.abs(tg.bolt - state.bolt) > 0.02) { wrench.position.copy(target.getWorldPosition(new THREE.Vector3())).add(new THREE.Vector3(0.18, 0.05, 0.2)); wrench.rotation.z += dt * 4; }
      // rueda pinchada sale y entra el repuesto
      target.position.z = wheelHome.z + state.off * 0.6;
      const aside = state.off * 0.75; // la rueda pinchada queda a un lado y deja ver el repuesto
      target.visible = state.store < 0.9;
      spare.position.set(lerp(-1.6, -1.18, state.spareIn), lerp(-0.6, -0.9 + 0.29 + state.lift * 0.08, state.spareIn), lerp(1.9, wheelHome.z, state.spareIn));
      spare.visible = state.off > 0.5;
      nums.forEach((m) => { m.visible = state.nums > 0.5; });
      if (state.store > 0.5) { target.position.set(-1.6, 0.25, 0); target.rotation.x = Math.PI / 2; target.visible = true; target.scale.setScalar(0.9); }
      else { target.rotation.x = 0; target.scale.setScalar(1); target.position.x = wheelHome.x - aside; target.position.y = wheelHome.y; }
    },
    camera: [-0.1, 0.7, 3.9], target: [-1.0, -0.45, 0.4],
  };
}

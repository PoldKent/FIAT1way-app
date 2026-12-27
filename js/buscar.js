// Buscador del inicio: palabras de todos los días → guía o pantalla que corresponde.
import { GUIDES } from './guias.js?v=202612270805';
import { LIGHTS } from './data.js?v=202612270805';
import { TOPIC_INDEX } from './manual.js?v=202612270805';

export const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9ñ ]+/g, ' ').replace(/\s+/g, ' ').trim();
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Frases y palabras de uso diario que se cambian por las que usa la app.
const SYN = [
  ['no prende', 'no arranca'], ['no enciende', 'no arranca'], ['no quiere arrancar', 'no arranca'], ['no parte', 'no arranca'], ['no pega', 'no arranca'],
  ['se planta', 'se apaga'], ['se para', 'se apaga'], ['se muere', 'se apaga'], ['se ahoga', 'se apaga tironea'], ['jalonea', 'tironea'], ['tironea', 'tironea se apaga'],
  ['chilla', 'chirrido ruido'], ['chirria', 'chirrido ruido'], ['rechina', 'chirrido ruido'], ['silba', 'chirrido ruido'], ['traquetea', 'golpe ruido'], ['golpetea', 'golpe ruido'], ['toc toc', 'golpe rotula rueda'], ['suena', 'ruido'], ['sonido', 'ruido'],
  ['hierve', 'calienta temperatura refrigerante'], ['bota agua', 'refrigerante calienta'], ['recalienta', 'calienta temperatura'], ['agua del radiador', 'refrigerante'],
  ['llanta', 'rueda neumatico'], ['llantas', 'rueda neumatico'], ['goma', 'rueda neumatico'], ['gomas', 'rueda neumatico'], ['cubierta', 'rueda neumatico'], ['pinchada', 'rueda neumatico cambiar rueda'], ['ponchada', 'rueda neumatico cambiar rueda'], ['rotulas', 'rotula'], ['terminales', 'terminal rotula'],
  ['banda', 'correa'], ['faja', 'correa'], ['distribucion', 'correa dentada'], ['correa de tiempo', 'correa dentada'],
  ['volante duro', 'direccion correa'], ['direccion dura', 'direccion correa'], ['timon', 'volante direccion'],
  ['bateria muerta', 'bateria descargada electrico'], ['no da corriente', 'bateria electrico'], ['cables puente', 'bateria cables'],
  ['foco', 'luz'], ['testigo', 'luz tablero'], ['check', 'luz motor tablero'], ['check engine', 'luz motor tablero'], ['tablero', 'luz tablero'],
  ['nafta', 'gasolina'], ['combustible', 'gasolina'], ['escaner', 'obd codigo'], ['scanner', 'obd codigo'], ['codigo', 'obd codigo'],
  ['aire no enfria', 'aire acondicionado correa alternador'], ['a c', 'aire acondicionado'],
  ['pastillas', 'frenos pastillas'], ['zapatas', 'frenos'], ['pedal', 'frenos pedal'],
  ['humea', 'humo'], ['bota humo', 'humo'], ['olor a quemado', 'humo olor'], ['huele', 'olor'],
];

function entries() {
  const E = [];
  const icon = {};
  for (const [g, G] of Object.entries(GUIDES)) {
    icon[g] = G.icon;
    E.push({ icon: G.icon, t: G.t, sub: `Guía paso a paso · ${G.sub}`, h: `#falla?s=${g}`, k: `${G.t} ${G.sub}`, w: 1.2 });
    for (const [rid, r] of Object.entries(G.results)) {
      E.push({ icon: G.icon, t: r.t, sub: `${G.t} · ${r.lvl}`, h: `#falla?s=${g}&p=${rid}`, k: r.t, k2: r.why, warn: !!(r.bad || r.stop) });
    }
  }
  const P = [
    ['⚙️', 'Correa dentada (distribución)', 'Dónde está, cuándo cambiarla, cómo revisarla y videos', '#correa', 'correa dentada distribucion cambio videos revisar cortada saltada valvulas arranque remolque', true],
    ['🛞', 'Las 3 correas del motor', 'Cuál revisar según lo que pasa', '#correas', 'correa correas direccion alternador aire acondicionado volante duro chirrido bateria', false],
    ['⚡', 'Fusibles', 'Dónde está la caja y cuál revisar', '#fusibles', 'fusible fusibles caja quemado bomba inyectores', false],
    ['🛠️', 'Mantenimiento', 'Cada cuánto cambiar aceite, filtros y correa', '#mantenimiento', 'mantenimiento service servicio aceite filtro cambio kilometraje', false],
    ['📋', 'Ficha técnica', 'Medidas, capacidades y datos del motor', '#ficha', 'ficha datos medidas capacidad litros potencia', false],
    ['📘', 'Manual en fácil', 'Todo el manual del Uno resumido', '#manual', 'manual instrucciones', false],
    ['⛽', 'Gasolina en Bolivia', 'Gasolina mala: qué hacer', '#gasolina', 'gasolina mala combustible bolivia ypfb', false],
    ['⚠️', 'Fallas comunes del motor', 'Lo que más se rompe en este motor', '#fallas', 'fallas comunes problemas motor', false],
    ['🚨', 'Luces del tablero', 'Qué significa cada luz', '#tablero', 'luz luces tablero testigo encendida', false],
    ['🔌', 'Lector OBD2 por Bluetooth', 'Leer los códigos de falla', '#obd', 'obd codigo codigos escaner bluetooth elm327 falla', false],
    ['📷', 'Revisar con la cámara', 'Humo, fugas y movimiento', '#camara', 'camara foto video humo fuga', false],
    ['🎙️', 'Grabar y analizar un ruido', 'Herramienta de sonido', '#sonido', 'sonido ruido grabar microfono', false],
    ['🩺', 'Válvulas por sonido', 'Analizar un video del arranque y la prueba de fugas', '#valvulas', 'valvula valvulas doblada dobladas compresion sonido arranque video fugas contraexplosion carbonilla carbon', true],
    ['📓', 'Bitácora de arreglos', 'Anota lo que le hiciste al auto', '#bitacora', 'bitacora anotar historial arreglos gastos', false],
    ['🧩', 'Caso real: Uno Way que no arrancaba', 'Lo aprendido de esa falla', '#caso', 'caso no arranca aprendido', false],
    ['🚗', 'Elegir mi modelo de Fiat', 'Mi Fiat y sus datos', '#mifiat', 'modelo fiat palio mobi strada argo cronos siena motor', false],
  ];
  for (const [ic, t, sub, h, k, warn] of P) E.push({ icon: ic, t, sub, h, k: `${t} ${k}`, warn, w: 1.1 });
  for (const l of LIGHTS) E.push({ icon: '🚨', t: `Luz: ${l.n}`, sub: 'Luces del tablero', h: '#tablero', k: `luz ${l.n}`, k2: l.q });
  for (const m of TOPIC_INDEX()) E.push({ icon: '📘', t: m.t, sub: 'Manual en fácil', h: `#manual?q=${encodeURIComponent(norm(m.t))}`, k: `${m.t} ${m.k}` });
  return E.map((e) => ({ ...e, toks: norm(e.k).split(' ').filter(Boolean), toks2: norm(e.k2).split(' ').filter((x) => x.length > 3) }));
}

function lev(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
const STOP = new Set(['el', 'la', 'los', 'las', 'de', 'del', 'mi', 'se', 'me', 'un', 'una', 'y', 'o', 'a', 'en', 'que', 'al', 'lo', 'le', 'con', 'por', 'muy', 'auto', 'carro', 'coche', 'cuando']);
export function expand(q) {
  let s = ` ${norm(q)} `;
  for (const [a, b] of SYN) if (s.includes(` ${a} `)) s += ` ${b} `;
  return [...new Set(s.split(' ').filter((w) => w && !STOP.has(w)))];
}
function tokScore(w, toks) {
  let best = 0;
  for (const t of toks) {
    if (t === w) return 3;
    if (w.length >= 3 && t.startsWith(w)) best = Math.max(best, 2.2);
    else if (w.length >= 4 && t[0] === w[0] && (lev(w, t) <= (w.length >= 7 ? 2 : 1))) best = Math.max(best, 1.6); // misma primera letra, para no confundir rueda con queda
  }
  return best;
}

let INDEX = null;
export function search(q, n = 8) {
  INDEX = INDEX || entries();
  const words = expand(q);
  if (!words.length) return [];
  return INDEX.map((e) => {
    let s = 0, hit = 0;
    for (const w of words) { const a = tokScore(w, e.toks), b = tokScore(w, e.toks2) * 0.35; const v = Math.max(a, b); if (v) hit++; s += v; }
    return { e, s: hit ? s * (e.w || 1) * (hit / words.length + 0.5) : 0 };
  }).filter((x) => x.s >= 1.5).sort((a, b) => b.s - a.s)
    .filter((x, i, arr) => arr.findIndex((y) => norm(y.e.t) === norm(x.e.t)) === i)
    .slice(0, n).map((x) => x.e);
}

export function bindSearch(root) {
  const inp = root.querySelector('#q'), out = root.querySelector('#sug');
  const render = () => {
    const q = inp.value.trim();
    if (q.length < 2) { out.innerHTML = ''; return; }
    const r = search(q);
    out.innerHTML = r.length
      ? `<div class="list">${r.map((e) => `<a class="li" href="${e.h}"><b>${e.icon}</b><span>${esc(e.t)}${e.warn ? ' <span class="pill bad">⛔ ojo</span>' : ''}<br><small class="muted">${esc(e.sub)}</small></span></a>`).join('')}</div>`
      : `<p class="small muted" style="margin:.5rem 0">No encontré nada con “${esc(q)}”. Prueba con otra palabra, como “correa”, “rueda” o “no prende”, o elige abajo lo que más se parece.</p>`;
  };
  inp.oninput = render;
  render();
}

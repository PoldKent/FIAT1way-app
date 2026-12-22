// "Tu falla: lo aprendido": síntomas → causas probables, pruebas paso a paso y datos útiles.
// Escrito con palabras propias a partir del informe del caso. Lo no confirmado va marcado.

const CAUSES = {
  gas: { n: 'Falta de gasolina (bomba, colador o filtro tapados)', c: '#ff8a3d' },
  chispa: { n: 'Falta de chispa (bobina, cables o su conector)', c: '#4b9dff' },
  correa: { n: 'Correa dentada cortada o saltada', c: '#e8483f' },
  rele: { n: 'Relé principal o fusible (F21, F22)', c: '#f2b84b' },
  inmo: { n: 'Inmovilizador (no reconoce la llave)', c: '#a77bff' },
  rot: { n: 'Sensor de rotación o computadora', c: '#3fbf7f' },
};
const BASE = { gas: 3, chispa: 2, correa: 2, rele: 1.5, inmo: 0.8, rot: 1 };

// Síntomas: cada uno suma o resta puntos a las causas. Es una lectura razonada, no una medición.
const SYMPTOMS = [
  { id: 'golpe', t: 'Se apagó andando, de golpe', w: { gas: 1, chispa: 1, correa: 1.5, rele: 1, rot: 0.5 } },
  { id: 'aceite', t: 'Salió el aviso de presión de aceite al apagarse', w: {}, note: 'Es normal: cuando el motor se detiene, la bomba de aceite deja de girar y el aviso se prende. Es una consecuencia, no la causa.' },
  { id: 'bomba', t: 'La bomba zumba 2–3 segundos al dar contacto', w: { rele: -1, gas: 0.5 }, note: 'Llega corriente a la bomba y el interruptor de corte no saltó. Que suene no prueba que empuje gasolina.' },
  { id: 'olor', t: 'No huele a gasolina después de dar arranque', w: { gas: 2.5, chispa: -0.5 } },
  { id: 'consumo', t: 'El consumo instantáneo del tablero sube mientras gira', w: { rot: -2, inmo: -0.6, chispa: 0.5 }, note: 'Si el consumo sube, la computadora ve girar el motor y manda pulsos a los inyectores: el sensor de rotación y la computadora probablemente funcionan. Si aun así no huele a gasolina, los inyectores abren pero no llega gasolina con presión.' },
  { id: 'nunca', t: 'Gira pero nunca explota, ni una vez', w: { gas: 1, chispa: 1, correa: 1 } },
  { id: 'liviano', t: 'Gira más rápido y liviano que antes', w: { correa: 3 } },
  { id: 'enfria', t: 'Arranca después de enfriarse 10–15 minutos', w: { chispa: 3, correa: -2 } },
  { id: 'sincambio', t: 'No sé si cambiaron la correa, o pasó de 60.000 km o 5 años', w: { correa: 1.5 } },
  { id: 'llave', t: 'La luz de la llave parpadea o queda encendida', w: { inmo: 4 } },
];
const MINE = ['golpe', 'aceite', 'bomba', 'olor', 'consumo', 'nunca', 'sincambio'];

// Pruebas, de la más barata a la más cara. ok/bad cambian las causas.
const TESTS = [
  { id: 't1', who: 'Tú', t: 'Dejar de dar arranque largo y no remolcarlo en cambio para hacerlo arrancar', d: 'Si la correa está cortada, hacer girar el motor puede doblar válvulas. También cuida la batería.', ok: 'Hecho', bad: null, eff: {} },
  { id: 't2', who: 'Tú', t: 'Revisar fusibles F21 (bomba, 15 A) y F22 (inyectores y bobina, 20 A) en la caja sobre la batería', d: 'Un fusible quemado lo explicaría todo y cuesta poco.', ok: 'Están bien', bad: 'Uno quemado', eff: { ok: { rele: -1.5 }, bad: { rele: 8 } }, link: ['#fusibles', '⚡ Fusibles'] },
  { id: 't3', who: 'Tú', t: 'Quitar la tapa del aceite de arriba del motor y mirar mientras otra persona da un arranque corto', d: 'Si se mueven el árbol de levas o los balancines, la correa trabaja. Si no se mueve nada, está cortada.', ok: 'Se mueve', bad: 'No se mueve', eff: { ok: { correa: -9 }, bad: { correa: 12 } }, link: ['#camara', '📷 Detector de movimiento'] },
  { id: 't4', who: 'Tú', t: 'Escuchar el arranque: ¿gira más rápido y parejo, como sin compresión?', d: 'Graba el arranque con la herramienta de sonido.', ok: 'Suena normal', bad: 'Liviano, sin compresión', eff: { ok: { correa: -1.5 }, bad: { correa: 3 } }, link: ['#sonido', '🎙️ Grabar el arranque'] },
  { id: 't5', who: 'Tú o taller', t: 'Leer códigos y datos en vivo con un lector OBD2', d: 'Mira si la computadora ve rpm al dar arranque y si hay códigos de bomba, bobina, rotación o inmovilizador. Si sale un código concreto, manda sobre esta lista.', ok: 'Sin códigos', bad: 'Con códigos', eff: {}, link: ['#obd', '🔌 Lector OBD2'] },
  { id: 't6', who: 'Taller', t: 'Prueba de chispa con un probador en el cable de una bujía', d: 'Sin chispa: bobina, su conector, fusible o señal de la computadora.', ok: 'Hay chispa', bad: 'No hay chispa', eff: { ok: { chispa: -9 }, bad: { chispa: 10 } } },
  { id: 't7', who: 'Taller', t: 'Echar un poco de spray de arranque en la entrada de aire y dar arranque', d: 'Si explota unos segundos y se apaga, hay chispa y compresión: lo que falta es gasolina.', ok: 'No explota', bad: 'Explota y se apaga', eff: { ok: { gas: -2 }, bad: { gas: 8, chispa: -4, correa: -4 } } },
  { id: 't8', who: 'Taller', t: 'Medir presión de gasolina con manómetro en la manguera que llega al riel', d: 'Valor orientativo 3,5–4,2 bar (medido en otro auto con el mismo motor, no es el dato oficial de tu versión). Cerca de cero al dar contacto es falla segura.', ok: 'Presión normal', bad: 'Baja o nula', eff: { ok: { gas: -9 }, bad: { gas: 12 } }, gauge: true },
  { id: 't9', who: 'Taller', t: 'Bajar la bomba, mirar el colador y si hay goma en el tanque; cambiar el filtro de gasolina', d: 'Si hay goma: limpiar el tanque y cambiar bomba y filtro.', ok: 'Limpio', bad: 'Con goma', eff: { bad: { gas: 4 } }, link: ['#sim3d?s=combustible', '🧊 Simulación del combustible'] },
  { id: 't10', who: 'Taller', t: 'Limpiar o cambiar inyectores (ultrasonido)', d: 'Hace falta si la goma llegó hasta los inyectores.', ok: 'No hizo falta', bad: 'Estaban sucios', eff: {} },
  { id: 't11', who: 'Taller', t: 'Medir la compresión de los 4 cilindros', d: 'Solo si la correa se cortó: dice si hay válvulas dobladas.', ok: 'Pareja', bad: 'Baja en algún cilindro', eff: {} },
];

const KEY = 'uno-caso-v1';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; } };

export function mount(el) {
  const saved = load();
  const st = { sym: new Set(saved?.sym || MINE), tests: saved?.tests || {}, km: saved?.km ?? '', year: saved?.year ?? '' };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ sym: [...st.sym], tests: st.tests, km: st.km, year: st.year })); } catch { /* sin almacenamiento */ } };

  el.innerHTML = `
    <h1>🧩 Tu falla: lo aprendido</h1>
    <div class="card alert">
      <h3>Lo más probable, sin confirmar</h3>
      <p>Con lo que contaste, lo que más encaja es que <b>no llega gasolina con presión a los inyectores</b>: una bomba que suena pero no empuja, o el colador y el filtro tapados por la goma de la gasolina de 2025–2026. Las otras dos causas a descartar son <b>falta de chispa</b> y <b>correa dentada cortada</b>. Ninguna está confirmada sin un lector de códigos y una prueba de presión.</p>
      <ol>
        <li><b>No lo remolques en cambio para hacerlo arrancar</b> ni le des arranques largos hasta revisar la correa.</li>
        <li>Lee el código de falla con un lector OBD2. <a href="#obd">🔌 Abrir el lector</a></li>
        <li>Pide en el taller tres pruebas: correa, chispa y presión de gasolina.</li>
      </ol>
    </div>

    <div class="card">
      <h3>Qué apuntan tus síntomas</h3>
      <p class="muted small">Marca lo que viste. Las barras se mueven con cada síntoma y con cada prueba de abajo. Es una lectura razonada, no un diagnóstico medido.</p>
      <div id="symList"></div>
      <div id="bars" style="margin-top:.8rem"></div>
      <div id="symNotes"></div>
    </div>

    <div class="card">
      <h3>Por qué importa el consumo del tablero</h3>
      ${pulseSVG()}
      <p class="small">El sensor de rotación avisa a la computadora que el motor gira. La computadora entonces abre los inyectores con pulsos eléctricos, y el tablero calcula el consumo con esos pulsos. Si el consumo sube, esa cadena funciona. Si no huele a gasolina, el problema está antes: la gasolina no llega con presión al riel. <span class="pill warn">razonamiento, no medido</span></p>
    </div>

    <div class="card">
      <h3>Pruebas, de la más barata a la más cara</h3>
      <p class="muted small">Las primeras cuatro las puedes hacer tú. Marca el resultado de cada una y la app lo recuerda en este celular.</p>
      <div id="tests"></div>
      <p><button class="btn small" id="resetCase">↺ Borrar mis respuestas</button></p>
    </div>

    <div class="card">
      <h3>Correa dentada</h3>
      <p>El cambio recomendado es cerca de <b>60.000 km o 5 años</b>, lo que llegue primero (un taller brasileño sugiere desde 50.000 km). Si nunca se cambió, es un sospechoso serio.</p>
      <div class="grid" style="grid-template-columns:1fr 1fr;gap:.5rem">
        <label class="small">Kilómetros desde el último cambio (o totales)<input id="beltKm" type="number" inputmode="numeric" min="0" step="1000" value="${st.km}" style="width:100%"></label>
        <label class="small">Año del último cambio (o del auto)<input id="beltYear" type="number" inputmode="numeric" min="2015" max="2030" value="${st.year}" style="width:100%"></label>
      </div>
      <div id="beltOut" style="margin-top:.5rem"></div>
      <ul class="small">
        <li><b>¿Dobla válvulas si se corta?</b> Las fuentes no coinciden <span class="pill warn">sin confirmar</span>. Por precaución, trátalo como si doblara y no lo hagas girar más.</li>
        <li><b>Señales:</b> se apaga de golpe sin ruido fuerte, gira más liviano y no vuelve a arrancar.</li>
        <li><b>En el 1.4 Evo el cambio es más delicado</b> que en el Fire viejo: tiene variador de fase y el sensor de fase está en otro lugar, así que el taller necesita herramientas para trabar el volante y el árbol de levas. El tensor se cambia junto con la correa.</li>
        <li><b>Costo de referencia en Brasil (2026):</b> kit R$ 200–350 más R$ 150–300 de mano de obra; reparar la culata después de una correa cortada, R$ 2.500–5.000. No hay precios bolivianos publicados.</li>
      </ul>
      <a class="btn small" href="#sim3d?s=motor">🧊 Simulación: correa cortada</a> <a class="btn small" href="#sim3d?s=auto&h=correa">🧊 Dónde está</a>
    </div>

    <div class="card">
      <h3>Combustible</h3>
      ${gaugeSVG()}
      <ul class="small">
        <li><b>Presión:</b> no hay un dato oficial para tu versión. En otro auto con el mismo motor un taller midió unos 4,2 bar con la bomba buena, y uno con falla no llegaba a 1,5 bar. Toma 3,5–4,2 bar como guía <span class="pill warn">sin confirmar</span>.</li>
        <li><b>Hay dos filtros:</b> un colador dentro del tanque, pegado a la bomba, y un filtro en la línea bajo el piso. Los dos se tapan con la goma.</li>
        <li><b>Toma de presión:</b> no se sabe si tu riel trae una válvula de prueba <span class="pill warn">sin confirmar</span>; los talleres suelen conectar el manómetro con un adaptador en el acople de la manguera.</li>
        <li><b>Interruptor de corte por golpe:</b> si hubiera saltado, la bomba no sonaría. Como suena, no parece ser esto.</li>
        <li><b>Seguro por la gasolina:</b> desde febrero de 2026 YPFB ofrecía un seguro si un taller autorizado confirmaba que el daño vino del combustible. La crisis se dio por cerrada en mayo de 2026, así que no se sabe si sigue recibiendo casos. <a href="#gasolina">⛽ Más</a></li>
      </ul>
    </div>

    <div class="card">
      <h3>Encendido y electricidad</h3>
      <p class="small">Si la bobina muere, la computadora sigue inyectando y el consumo del tablero sube igual. Por eso la chispa es el segundo sospechoso.</p>
      <table>
        <tr><th>Pieza</th><th>Cómo falla</th><th>En tu caso</th></tr>
        <tr><td>Bobina (una pieza para los 4 cilindros, con cables)</td><td>Se apaga andando, a veces en caliente; puede volver a arrancar tras enfriarse 10–15 min</td><td><span class="pill warn">Media</span></td></tr>
        <tr><td>Conector y cables de la bobina</td><td>Conector reseco o cable a masa recalientan la bobina</td><td><span class="pill warn">Media</span></td></tr>
        <tr><td>Relé principal y fusibles</td><td>Un relé malo explicó otros casos de “gira y no arranca”</td><td><span class="pill warn">Media</span>, barato de revisar</td></tr>
        <tr><td>Sensor de rotación</td><td>Sin su señal no hay chispa ni inyección</td><td><span class="pill ok">Baja</span>: el consumo subía</td></tr>
        <tr><td>Sensor de fase</td><td>Señal fuera de rango</td><td><span class="pill ok">Baja</span> a media</td></tr>
        <tr><td>Sensores MAP y temperatura</td><td>Arranque difícil, rara vez un “no arranca” total</td><td><span class="pill ok">Baja</span></td></tr>
        <tr><td>Alarma no original</td><td>Puede cortar bobina y bomba sin aviso</td><td>Solo si tiene una</td></tr>
      </table>
      <p class="muted small">Los casos de bobina y relé vienen de foros de dueños, no de mecánicos verificados.</p>
    </div>

    <div class="card">
      <h3>Precios aproximados en Bolivia</h3>
      <p class="muted small">Lo que contaron talleres bolivianos a la prensa en octubre de 2025. No hay listas por pieza para el Uno; pide siempre cotización antes de cambiar piezas.</p>
      ${priceSVG()}
    </div>

    <div class="card">
      <h3>Datos sin confirmar</h3>
      <ul class="small">
        <li>Código de motor 327A0B8: solo aparece en tus manuales.</li>
        <li>Presión de gasolina oficial para tu versión.</li>
        <li>Si el motor dobla válvulas cuando se corta la correa.</li>
        <li>Si tu riel tiene válvula de prueba y si tu Uno tiene un módulo aparte para la bomba.</li>
        <li>Ubicación exacta del conector OBD2 y de la bomba.</li>
        <li>Precios por pieza en Bolivia.</li>
      </ul>
      <p class="muted small">Basado en el informe de tu caso (diciembre de 2026), que reunió talleres brasileños del motor Fire Evo, foros de dueños y prensa boliviana, más tus manuales. Resumido con palabras propias.</p>
    </div>
    <div class="disclaimer">Esta página ordena las pistas; no reemplaza las pruebas del taller.</div>`;

  const $ = (s) => el.querySelector(s);

  function scores() {
    const s = { ...BASE };
    for (const sy of SYMPTOMS) if (st.sym.has(sy.id)) for (const [k, v] of Object.entries(sy.w)) s[k] += v;
    for (const t of TESTS) { const r = st.tests[t.id]; const e = r && t.eff[r]; if (e) for (const [k, v] of Object.entries(e)) s[k] += v; }
    for (const k in s) s[k] = Math.max(0.05, s[k]);
    const tot = Object.values(s).reduce((a, b) => a + b, 0);
    return Object.entries(s).map(([k, v]) => [k, v / tot]).sort((a, b) => b[1] - a[1]);
  }
  function renderBars() {
    const sc = scores();
    $('#bars').innerHTML = sc.map(([k, p], i) => `
      <div style="margin:.35rem 0">
        <div class="small" style="display:flex;justify-content:space-between"><span>${i === 0 ? '<b>' : ''}${CAUSES[k].n}${i === 0 ? '</b>' : ''}</span><span>${Math.round(p * 100)}%</span></div>
        <div style="height:12px;background:#0c0f12;border-radius:6px;overflow:hidden"><div style="height:100%;width:${(p * 100).toFixed(1)}%;background:${CAUSES[k].c};transition:width .4s"></div></div>
      </div>`).join('');
    const notes = SYMPTOMS.filter((s) => st.sym.has(s.id) && s.note).map((s) => `<div class="step small">💡 ${s.note}</div>`);
    $('#symNotes').innerHTML = notes.join('');
  }
  $('#symList').innerHTML = SYMPTOMS.map((s) => `<label class="small" style="display:flex;gap:.5rem;align-items:flex-start;margin:.3rem 0"><input type="checkbox" data-sym="${s.id}" ${st.sym.has(s.id) ? 'checked' : ''}> <span style="text-align:left;color:var(--text)">${s.t}</span></label>`).join('');
  el.querySelectorAll('[data-sym]').forEach((c) => c.onchange = () => { c.checked ? st.sym.add(c.dataset.sym) : st.sym.delete(c.dataset.sym); save(); renderBars(); });

  function renderTests() {
    $('#tests').innerHTML = TESTS.map((t, i) => {
      const r = st.tests[t.id];
      return `<div class="step">
        <b>${i + 1}.</b> <span class="pill">${t.who}</span> ${t.t}<br><span class="muted small">${t.d}</span>
        ${t.link ? ` <a class="small" href="${t.link[0]}">${t.link[1]}</a>` : ''}
        <div style="margin-top:.3rem">
          <button class="btn small ${r === 'ok' ? 'on' : ''}" data-t="${t.id}" data-r="ok">✅ ${t.ok}</button>
          ${t.bad ? `<button class="btn small ${r === 'bad' ? 'on' : ''}" data-t="${t.id}" data-r="bad">⚠️ ${t.bad}</button>` : ''}
        </div></div>`;
    }).join('');
    el.querySelectorAll('[data-t]').forEach((b) => b.onclick = () => { const id = b.dataset.t; st.tests[id] = st.tests[id] === b.dataset.r ? undefined : b.dataset.r; save(); renderTests(); renderBars(); });
  }
  $('#resetCase').onclick = () => { st.tests = {}; st.sym = new Set(MINE); save(); el.querySelectorAll('[data-sym]').forEach((c) => { c.checked = st.sym.has(c.dataset.sym); }); renderTests(); renderBars(); };

  function renderBelt() {
    const km = +$('#beltKm').value || 0, yr = +$('#beltYear').value || 0;
    st.km = $('#beltKm').value; st.year = $('#beltYear').value; save();
    if (!km && !yr) { $('#beltOut').innerHTML = '<p class="muted small">Escribe los kilómetros o el año para ver cuánto falta.</p>'; return; }
    const now = new Date().getFullYear() + new Date().getMonth() / 12;
    const pk = km / 60000, py = yr ? (now - yr) / 5 : 0, p = Math.max(pk, py);
    const cls = p >= 1 ? 'bad' : p >= 0.8 ? 'warn' : 'ok';
    const col = { bad: '#e8483f', warn: '#f2b84b', ok: '#3fbf7f' }[cls];
    const why = pk >= py ? `${km.toLocaleString('es-BO')} de 60.000 km` : `${(now - yr).toFixed(1)} de 5 años`;
    $('#beltOut').innerHTML = `<div style="height:14px;background:#0c0f12;border-radius:7px;overflow:hidden"><div style="height:100%;width:${Math.min(100, p * 100).toFixed(0)}%;background:${col}"></div></div>
      <p class="small"><span class="pill ${cls}">${p >= 1 ? 'Pasado del cambio' : p >= 0.8 ? 'Cerca del cambio' : 'Dentro del plazo'}</span> ${why}. ${p >= 1 ? 'Es un sospechoso serio: revísala antes de seguir dando arranque.' : ''}</p>`;
  }
  $('#beltKm').oninput = renderBelt; $('#beltYear').oninput = renderBelt;

  renderBars(); renderTests(); renderBelt();
  return () => {};
}

function pulseSVG() {
  // cadena: sensor → computadora → inyector → tablero, con pulsos animados y gasolina que no llega
  return `<svg viewBox="0 0 340 120" width="100%" style="max-width:520px;display:block;margin:.3rem auto" role="img" aria-label="Diagrama: sensor de rotación, computadora, inyectores y consumo">
    <style>.pl{animation:pm 1.2s linear infinite}@keyframes pm{from{stroke-dashoffset:24}to{stroke-dashoffset:0}}.bl{animation:bk 1.2s steps(2) infinite}@keyframes bk{50%{opacity:.25}}</style>
    <g font-size="9" fill="#e8edf2" text-anchor="middle">
      <rect x="6" y="20" width="62" height="34" rx="6" fill="#1f3a2b" stroke="#3fbf7f"/><text x="37" y="35">Sensor de</text><text x="37" y="46">rotación ✓</text>
      <rect x="98" y="20" width="62" height="34" rx="6" fill="#1b2c44" stroke="#4b9dff"/><text x="129" y="35">Computadora</text><text x="129" y="46">manda pulsos ✓</text>
      <rect x="190" y="20" width="62" height="34" rx="6" fill="#3a2a16" stroke="#f2b84b"/><text x="221" y="35">Inyectores</text><text x="221" y="46">abren</text>
      <rect x="276" y="20" width="58" height="34" rx="6" fill="#222" stroke="#888"/><text x="305" y="35">Tablero:</text><text x="305" y="46" class="bl">consumo ↑</text>
      <line x1="68" y1="37" x2="98" y2="37" stroke="#3fbf7f" stroke-width="2" stroke-dasharray="4 8" class="pl"/>
      <line x1="160" y1="37" x2="190" y2="37" stroke="#4b9dff" stroke-width="2" stroke-dasharray="4 8" class="pl"/>
      <line x1="252" y1="37" x2="276" y2="37" stroke="#888" stroke-width="2" stroke-dasharray="4 8" class="pl"/>
      <rect x="168" y="78" width="106" height="30" rx="6" fill="#3d1a18" stroke="#e8483f"/><text x="221" y="91">Gasolina sin presión</text><text x="221" y="102">(bomba, colador, filtro)</text>
      <line x1="221" y1="78" x2="221" y2="56" stroke="#e8483f" stroke-width="2" stroke-dasharray="3 3"/><text x="244" y="70" fill="#ff8a7a">✗ no llega</text>
    </g></svg>`;
}

function gaugeSVG() {
  const cx = 110, cy = 100, R = 80, max = 6;
  const ang = (v) => Math.PI + (v / max) * Math.PI;
  const pt = (v, r) => [cx + r * Math.cos(ang(v)), cy + r * Math.sin(ang(v))];
  const arc = (a, b, c) => { const [x0, y0] = pt(a, R), [x1, y1] = pt(b, R); return `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)} A${R} ${R} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}" stroke="${c}" stroke-width="14" fill="none"/>`; };
  let ticks = '';
  for (let v = 0; v <= max; v++) { const [x, y] = pt(v, R - 20); ticks += `<text x="${x.toFixed(1)}" y="${(y + 3).toFixed(1)}" font-size="10" fill="#bbb" text-anchor="middle">${v}</text>`; }
  const [nx, ny] = pt(3.9, R - 8);
  return `<svg viewBox="0 0 220 118" width="100%" style="max-width:320px;display:block;margin:.3rem auto" role="img" aria-label="Presión de gasolina orientativa">
    ${arc(0, 1.5, '#b8322a')}${arc(1.5, 3.5, '#7a6326')}${arc(3.5, 4.2, '#2f6f4f')}${arc(4.2, 6, '#333a42')}${ticks}
    <line x1="${cx}" y1="${cy}" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="#ff4d3d" stroke-width="3" stroke-linecap="round"><animate attributeName="x2" values="${pt(0.3, R - 8)[0].toFixed(1)};${nx.toFixed(1)};${pt(0.3, R - 8)[0].toFixed(1)}" dur="5s" repeatCount="indefinite"/><animate attributeName="y2" values="${pt(0.3, R - 8)[1].toFixed(1)};${ny.toFixed(1)};${pt(0.3, R - 8)[1].toFixed(1)}" dur="5s" repeatCount="indefinite"/></line>
    <circle cx="${cx}" cy="${cy}" r="6" fill="#ddd"/>
    <text x="${cx}" y="${cy + 15}" font-size="10" fill="#e8edf2" text-anchor="middle">bar · verde 3,5–4,2 (guía, sin confirmar) · rojo &lt; 1,5 falla</text>
  </svg>`;
}

function priceSVG() {
  const rows = [['Reparación promedio por gasolina mala', 500, 1000], ['Inyectores', 500, 2500], ['Afinado', 400, 500], ['Cambio de bomba o electroválvulas', 2000, 3000, true]];
  const max = 3000, X0 = 150, Wd = 180;
  const bars = rows.map(([n, a, b, more], i) => {
    const y = 10 + i * 30, x1 = X0 + a / max * Wd, x2 = X0 + b / max * Wd;
    return `<text x="0" y="${y + 11}" font-size="9" fill="#e8edf2">${n}</text>
      <rect x="${X0}" y="${y + 3}" width="${Wd}" height="10" rx="5" fill="#0c0f12"/>
      <rect x="${x1.toFixed(1)}" y="${y + 3}" width="${(x2 - x1).toFixed(1)}" height="10" rx="5" fill="#f2b84b" ${more ? 'opacity=".6"' : ''}/>
      <text x="${(x2 + 3).toFixed(1)}" y="${y + 12}" font-size="8" fill="#bbb">${more ? `Bs ${a.toLocaleString('es-BO')}+` : `Bs ${a}–${b.toLocaleString('es-BO')}`}</text>`;
  }).join('');
  return `<svg viewBox="0 0 395 130" width="100%" style="max-width:560px;display:block" role="img" aria-label="Rangos de precios en bolivianos">${bars}</svg>`;
}

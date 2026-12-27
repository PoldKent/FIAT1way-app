// Válvulas por sonido: qué se puede saber, análisis de un video ya grabado y prueba de fugas con el mecánico.
import { analyzeCranking, crankNotes, hissLevel, leakVerdict, synthCrank, PLACES } from './valvulas-dsp.js?v=202612270805';
import { recorder } from './grabar.js?v=202612270805';
import { SOURCES } from './data.js?v=202612270805';

const KEY = 'uno-fugas-v1';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const src = (...ids) => `<span class="src">Fuente: ${ids.map((i) => `<a href="${SOURCES[i].u}" target="_blank" rel="noopener">${i}</a>`).join(', ')}</span>`;
const LBL = { bad: 'Atención', warn: 'Ojo', ok: 'Dato', '': 'Pista' };
const EX = [['parejo', 'Parejo, unas 200 rpm', () => synthCrank(200)], ['debil', 'Un cilindro sin compresión', () => synthCrank(200, { weak: 1 })], ['liviano', 'Rápido y liviano, casi sin compresión', () => synthCrank(400, { weak: 0 })]];

export function mount(el) {
  const rec = recorder();
  let st; try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { st = {}; }
  if (!Array.isArray(st.cyl)) st = { amb: null, cyl: [{}, {}, {}, {}] };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* sin almacenamiento */ } };
  let audio = null, playing = null;

  el.innerHTML = `
    <h1>Válvulas por sonido</h1>
    <div class="card alert"><b>⛔ No des arranque para grabarlo</b> si el auto se apagó andando y nadie revisó la correa dentada. Si la correa saltó, cada vuelta puede doblar válvulas. Usa un video que ya tengas.</div>
    <div class="card">
      <p style="margin-top:0"><b>El sonido da pistas, pero no puede confirmar que las válvulas estén sanas.</b></p>
      <p class="small" style="margin-bottom:0">Sirve para notar un cilindro sin compresión y, con el mecánico, para oír por dónde se escapa el aire. Esa segunda prueba es la que de verdad señala una válvula.</p>
    </div>

    <h2>1. Analiza un video que ya tienes</h2>
    <div class="card">
      <p style="margin-top:0" class="small">Elige un video o audio donde se oiga girar el motor sin prender, de 5 segundos o más. Se analiza en tu celular y no se sube a ningún lado.</p>
      <label class="btn primary" style="display:inline-flex;cursor:pointer;color:inherit">🎞️ Elegir video o audio<input type="file" id="file" accept="audio/*,video/*" hidden></label>
      <p id="fInfo" class="small muted" role="status"></p>
      <div id="fOut"></div>
    </div>
    <details><summary>Escuchar cómo suena cada caso</summary>
      <p class="small muted">Sonidos hechos por la app, no grabaciones de un auto real.</p>
      ${EX.map(([k, n]) => `<div class="row" style="justify-content:space-between"><span class="small">${n}</span><span><button class="btn small" data-ex="${k}">▶️ Oír</button><button class="btn small" data-exa="${k}">🔍 Analizar</button></span></div>`).join('')}
      <div id="exOut"></div>
    </details>

    <h2>2. Prueba de fugas con el mecánico</h2>
    <div class="card">
      <p style="margin-top:0">El mecánico mete aire en cada cilindro por el agujero de la bujía, con el motor quieto. <b>Si una válvula no cierra, el aire se oye salir.</b></p>
      <ul class="small">
        <li><b>Entrada de aire:</b> válvula de admisión.</li>
        <li><b>Caño de escape:</b> válvula de escape.</li>
        <li><b>Tapa de aceite:</b> aros del pistón. Un poco es normal.</li>
      </ul>
      <p class="small">Primero la correa y el motor a punto, y el cilindro que se prueba con sus dos válvulas cerradas. Si no, una válvula sana puede parecer mala. Mantén manos y ropa lejos de las correas: el aire puede hacer girar el motor.</p>
      <ol class="small csteps">
        <li>Con el compresor listo pero sin aire en el cilindro, graba el silencio del taller.</li>
        <li>Elige el cilindro y, con el aire puesto, graba en los tres lugares con el celular a unos 10 cm.</li>
        <li>Repite en los 4 cilindros, siempre a la misma distancia.</li>
      </ol>
      <button class="btn small" id="amb">⏺️ Silencio del taller</button>
      <label>Cilindro</label>
      <select id="cyl">${[1, 2, 3, 4].map((n) => `<option value="${n - 1}">Cilindro ${n}</option>`).join('')}</select>
      <div class="row" style="margin-top:.5rem">${Object.entries(PLACES).map(([k, n]) => `<button class="btn small" data-pl="${k}">⏺️ ${n}</button>`).join('')}</div>
      <p id="lInfo" class="small muted" role="status"></p>
      <div id="lOut"></div>
      <p class="small">El número que manda es el del aparato del mecánico: hasta 10 % de fuga está bien, y más de 20 % en un cilindro ya pide abrir y mirar. ${src('S20')}</p>
      <p class="small muted">Esta comparación con el micrófono todavía no se probó en un motor real. Úsala como ayuda para el oído.</p>
      <button class="btn small" id="lClear">Borrar mediciones</button>
    </div>

    <h2>3. Grabar un arranque nuevo</h2>
    <div class="card">
      <p style="margin-top:0" class="small">Solo cuando el taller ya lo permitió. Marca las dos cosas para usar el micrófono:</p>
      <label class="row small" style="color:inherit;flex-wrap:nowrap;align-items:flex-start"><input type="checkbox" id="g1"> <span>Un mecánico vio la correa dentada entera.</span></label>
      <label class="row small" style="color:inherit;flex-wrap:nowrap;align-items:flex-start"><input type="checkbox" id="g2"> <span>También comprobó el punto del motor con las trabas.</span></label>
      <button class="btn" id="rec" disabled>⏺️ Grabar arranque (6 s)</button>
      <p id="rInfo" class="small muted" role="status"></p>
      <div id="rOut"></div>
    </div>

    <h2>Lo que se dice y lo que se sabe</h2>
    <details><summary>¿Si no hace contraexplosiones, las válvulas están bien?</summary>
      <p class="small">No. A veces un motor con válvulas dobladas explota por la admisión al dar arranque, como un Dodge que tenía cuatro dobladas ${src('S15')}. Pero también pasa con carbonilla en las válvulas ${src('S16')} o con los cables de bujía cruzados ${src('S17')}.</p>
      <p class="small">Con la correa cortada, el árbol de levas no gira y las válvulas no abren ni cierran ${src('S17')}. Entonces lo esperable es que no explote nada, estén dobladas o no.</p></details>
    <details><summary>¿Si la correa se corta, siempre suena fuerte?</summary>
      <p class="small">No. Puede oírse un golpeteo corto, pero no siempre ${src('S18')}. Un dueño contó que su auto se apagó “muy suave”, sin golpe metálico, con 106.500 km ${src('S19')}. Y si la correa salta dientes, puede quedar entera en su lugar.</p></details>
    <details><summary>¿Puede ser carbonilla?</summary>
      <p class="small">Es posible, pero encaja peor con un apagado de golpe. La carbonilla suele avisar antes con ralentí inestable o tirones ${src('S24')}. En sus motores, GM sí describe válvulas pegadas por carbonilla que dejan el auto girando sin arrancar, y lo relaciona con gasolina contaminada ${src('S16')}. La prueba de fugas también la detecta.</p></details>
    <details><summary>¿La correa aguanta hasta los 100.000 km?</summary>
      <p class="small">Algunas sí, pero no es un margen seguro. En el Grand Siena, que también usa el 1.4 Evo, el plan pide cambiarla a los 60.000 km ${src('S21')}. Su manual 2019 agrega “o 48 meses”, y la mitad si se anda en polvo ${src('S22')}.</p>
      <p class="small">Dueños de Uno 1.4 contaron cortes a los 14.300, 105.000 y 147.000 km ${src('S23')}.</p></details>
    <details><summary>¿Qué puede decir el micrófono?</summary>
      <p class="small">Un motor con buena compresión gira con ritmo parejo, y un cilindro flojo deja un hueco en ese ritmo ${src('S25')}. Si los cuatro están flojos por igual, algo típico de una correa saltada, el ritmo también puede sonar parejo. Por el sonido solo no se puede saber si hay válvulas dobladas ${src('S26')}.</p></details>
    <div class="row"><a class="btn small" href="#correa">🔧 Correa dentada</a><a class="btn small" href="#falla?s=noarranca&p=correa">🔑 Guía “No arranca”</a></div>`;

  const $ = (s) => el.querySelector(s);
  const notes = (list) => list.map(([c, t]) => `<p class="small"><span class="pill ${c}">${LBL[c]}</span> ${esc(t)}</p>`).join('');

  function plot(cv, r) {
    const W = cv.width, H = cv.height, g = cv.getContext('2d'), n = r.env.length;
    const o = Array.from(r.env).sort((a, b) => a - b), lo = o[Math.floor(n * 0.005)], hi = o[Math.floor(n * 0.97)] + 1.5; // un ruido suelto no aplasta el dibujo
    const X = (i) => i / n * W, Y = (v) => H - 8 - (Math.min(v, hi) - lo) / (hi - lo || 1) * (H - 26);
    g.fillStyle = '#05080b'; g.fillRect(0, 0, W, H); g.strokeStyle = '#4b8ad6'; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i < n; i++) i ? g.lineTo(X(i), Y(r.env[i])) : g.moveTo(X(i), Y(r.env[i])); g.stroke();
    g.fillStyle = '#f2b84b'; for (const i of r.hits) { g.beginPath(); g.arc(X(i), Y(r.env[i]) - 6, 3.5, 0, 7); g.fill(); }
  }
  // muestra el resultado de un arranque; con `pick` deja elegir el tramo a mano
  function show(out, x, sr, pick, t0 = null, t1 = null) {
    const r = analyzeCranking(x, sr, t0, t1), f1 = (v) => v.toFixed(1);
    out.innerHTML = `${r.ok ? `<canvas class="wave" width="720" height="140" style="height:140px" role="img" aria-label="Golpes del arranque"></canvas><p class="small muted">Tramo de ${f1(r.t0).replace('.', ',')} a ${f1(r.t1).replace('.', ',')} s. Cada punto es un golpe de compresión: míralos parejos o con huecos.</p>` : ''}
      ${notes(crankNotes(r))}
      ${pick ? `<details><summary>Elegir el tramo a mano</summary><div class="form-grid"><div><label>Desde (s)</label><input type="number" data-t0 min="0" step="0.5" value="${r.t0 !== undefined ? f1(r.t0) : 0}"></div><div><label>Hasta (s)</label><input type="number" data-t1 min="0" step="0.5" value="${f1(r.t1 !== undefined ? r.t1 : Math.min(x.length / sr, 10))}"></div></div>
        <div class="row"><button class="btn small" data-go>🔍 Analizar ese tramo</button><button class="btn small" data-hear>▶️ Oír ese tramo</button></div><p class="small muted" data-msg></p></details>` : ''}`;
    if (r.ok) plot(out.querySelector('canvas'), r);
    if (!pick) return r;
    const val = () => [Number(out.querySelector('[data-t0]').value), Number(out.querySelector('[data-t1]').value)];
    const bad = () => { const [a, b] = val(), e = !(a >= 0 && b - a >= 2 && a < x.length / sr); out.querySelector('[data-msg]').textContent = e ? 'El tramo tiene que durar 2 segundos o más y estar dentro de la grabación.' : ''; return e; };
    out.querySelector('[data-go]').onclick = () => { if (!bad()) show(out, x, sr, true, ...val()); };
    out.querySelector('[data-hear]').onclick = () => { if (!bad()) { const [a, b] = val(); play(x.subarray(Math.floor(a * sr), Math.floor(b * sr)), sr); } };
    return r;
  }
  function stopPlay() { if (playing) { playing.close().catch(() => {}); playing = null; } }
  function play(x, sr) {
    stopPlay(); const ac = new (window.AudioContext || window.webkitAudioContext)(); playing = ac;
    const b = ac.createBuffer(1, x.length, sr); b.copyToChannel(x, 0); const s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start();
    s.onended = () => { if (playing === ac) stopPlay(); };
  }

  // 1. archivo ya grabado
  let job = 0;
  $('#file').onchange = async (ev) => {
    const f = ev.target.files && ev.target.files[0]; if (!f) return;
    ev.target.value = ''; const mine = ++job, info = $('#fInfo'); $('#fOut').innerHTML = '';
    if (f.size > 200e6) { info.textContent = 'El video es muy pesado (más de 200 MB). Recórtalo y elige solo la parte del arranque.'; return; }
    info.textContent = 'Leyendo el sonido…';
    let ac = null;
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const buf = await ac.decodeAudioData(await f.arrayBuffer());
      if (mine !== job || !el.isConnected) return;
      const n = Math.min(buf.length, Math.floor(buf.sampleRate * 180)), x = new Float32Array(n);
      for (let c = 0; c < buf.numberOfChannels; c++) { const d = buf.getChannelData(c); for (let i = 0; i < n; i++) x[i] += d[i] / buf.numberOfChannels; }
      info.textContent = 'Buscando el arranque…';
      await new Promise((r) => setTimeout(r, 30));
      if (mine !== job || !$('#fOut')) return;
      audio = { x, sr: buf.sampleRate }; show($('#fOut'), audio.x, audio.sr, true);
      info.textContent = buf.length > n ? `${f.name}: analicé los primeros 3 minutos.` : f.name;
    } catch { if (mine === job && $('#fInfo')) info.textContent = 'No pude leer el sonido de ese archivo. Prueba con otro video o con una nota de voz.'; }
    finally { if (ac) ac.close().catch(() => {}); }
  };
  el.querySelectorAll('[data-ex]').forEach((b) => b.onclick = () => { const { x, sr } = EX.find((e) => e[0] === b.dataset.ex)[2](); play(x, sr); });
  el.querySelectorAll('[data-exa]').forEach((b) => b.onclick = () => { const e = EX.find((q) => q[0] === b.dataset.exa), { x, sr } = e[2](); show($('#exOut'), x, sr, false); });

  // 2. prueba de fugas
  function leaks() {
    const has = st.cyl.some((c) => Object.keys(c).length), fmt = (v) => (typeof v === 'number' ? `${v - st.amb >= 0 ? '+' : ''}${Math.round(v - st.amb)} dB` : '–');
    el.querySelectorAll('[data-pl]').forEach((b) => b.disabled = st.amb === null);
    $('#lClear').hidden = st.amb === null && !has;
    $('#lOut').innerHTML = st.amb === null ? '<p class="small muted">Empieza por el silencio del taller.</p>' : `
      <table><thead><tr><th>Cil.</th>${Object.values(PLACES).map((n) => `<th>${n}</th>`).join('')}</tr></thead><tbody>${st.cyl.map((c, i) => `<tr><td><b>${i + 1}</b></td>${Object.keys(PLACES).map((k) => `<td>${fmt(c[k])}</td>`).join('')}</tr>`).join('')}</tbody></table>
      <p class="small muted">Cuánto más fuerte suena que el silencio del taller. Desde +6 dB ya se oye aire.</p>
      ${leakVerdict(st.amb, st.cyl.map((c) => (Object.keys(c).length ? c : null))).map(([n, c, t]) => `<p class="small"><span class="pill ${c}">Cilindro ${n}</span> ${esc(t)}</p>`).join('')}`;
  }
  async function grab(btn, secs, info, done) {
    if (rec.busy()) { info.textContent = 'Espera a que termine la grabación.'; return; }
    try {
      const r = await rec.record(secs, (t) => { info.innerHTML = `<span class="rec-dot"></span> Grabando… ${t.toFixed(1).replace('.', ',')} de ${secs} s`; });
      if (!r) return;
      if (r.x.length < r.sr * 1.5) { info.textContent = 'La grabación salió muy corta. Intenta de nuevo.'; return; }
      info.textContent = 'Listo.'; done(r);
    } catch (e) { info.textContent = e.message; }
  }
  $('#amb').onclick = () => grab($('#amb'), 4, $('#lInfo'), ({ x, sr }) => { st = { amb: hissLevel(x, sr), cyl: [{}, {}, {}, {}] }; save(); leaks(); });
  el.querySelectorAll('[data-pl]').forEach((b) => b.onclick = () => { const i = +$('#cyl').value; grab(b, 4, $('#lInfo'), ({ x, sr }) => { st.cyl[i][b.dataset.pl] = hissLevel(x, sr); save(); leaks(); }); });
  $('#lClear').onclick = () => { st = { amb: null, cyl: [{}, {}, {}, {}] }; save(); $('#lInfo').textContent = ''; leaks(); };
  leaks();

  // 3. arranque nuevo, solo con la correa y el punto comprobados
  const gate = () => { $('#rec').disabled = !($('#g1').checked && $('#g2').checked); };
  $('#g1').onchange = gate; $('#g2').onchange = gate;
  $('#rec').onclick = () => grab($('#rec'), 6, $('#rInfo'), ({ x, sr }) => show($('#rOut'), x, sr, true));

  return () => { job++; stopPlay(); rec.close(); };
}

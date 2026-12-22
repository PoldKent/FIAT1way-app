import { SOURCES, SPECS, VERSION_NOTE, MAINTENANCE, COMMON_FAILURES, FUSES, LIGHTS, FUEL_BOLIVIA } from './data.js';
import { ICONS, COLOR_LABEL, CAR_SVG, FUEL_SVG } from './icons.js';
import { MANUAL_LIGHTS } from './manual.js';
import { mountCluster } from './cluster.js';

const $ = (s, r = document) => r.querySelector(s);
const view = $('#view');
let cleanup = null;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const src = (ids) => ids && ids.length
  ? `<div class="src">Fuente: ${ids.map((i) => SOURCES[i].u ? `<a href="${SOURCES[i].u}" target="_blank" rel="noopener">${i}</a>` : `<span title="${esc(SOURCES[i].t)}">${i} (${i[0] === 'M' ? 'manual' : 'informe'})</span>`).join(', ')}</div>`
  : `<div class="src">Sin fuente confiable</div>`;

const DISCLAIMER = `<div class="disclaimer">Esta app es una ayuda para entender y describir la falla. No reemplaza a un mecánico ni a un escáner. Antes de tocar el motor, apágalo, quita la llave y déjalo enfriar.</div>`;

// ---------- Páginas ----------
const pages = {
  inicio() {
    return `
      <h1>Fiat Uno Way 2020 · 1.4 Evo</h1>
      ${CAR_SVG}
      <div class="card alert">
        <h3>¿El motor gira pero no arranca?</h3>
        <p>Si el auto se apagó andando y ahora gira sin arrancar, sigue la guía paso a paso. Te ayuda a separar gasolina, chispa, correa dentada e inmovilizador antes de ir al taller.</p>
        <a class="btn primary" href="#noarranca">Abrir la guía</a> <a class="btn" href="#sim3d?s=auto&h=inercial">🧊 Ver piezas en 3D</a> <a class="btn" href="#obd">🔌 Leer códigos</a> <a class="btn" href="#caso">🧩 Lo aprendido de tu falla</a>
      </div>
      <div class="grid">
        <a class="tile" href="#sim3d?s=auto"><b>🚗</b>Tu auto en 3D: dónde está cada pieza</a>
        <a class="tile" href="#manual"><b>📘</b>Manual del Uno, en fácil</a>
        <a class="tile" href="#sim3d"><b>🧊</b>Simulaciones 3D de fallas</a>
        <a class="tile" href="#caso"><b>🧩</b>Tu falla: lo aprendido</a>
        <a class="tile" href="#obd"><b>🔌</b>Lector OBD2 por Bluetooth</a>
        <a class="tile" href="#camara"><b>📷</b>Diagnóstico con cámara</a>
        <a class="tile" href="#sonido"><b>🎙️</b>Diagnóstico por sonido</a>
        <a class="tile" href="#tablero"><b>🚨</b>Luces del tablero</a>
        <a class="tile" href="#ficha"><b>📋</b>Ficha técnica</a>
        <a class="tile" href="#mantenimiento"><b>🛠️</b>Mantenimiento</a>
        <a class="tile" href="#fusibles"><b>⚡</b>Fusibles</a>
        <a class="tile" href="#fallas"><b>⚠️</b>Fallas comunes</a>
        <a class="tile" href="#gasolina"><b>⛽</b>Gasolina en Bolivia</a>
        <a class="tile" href="#bitacora"><b>📓</b>Bitácora</a>
      </div>
      <p class="small muted">Funciona sin conexión después de abrirla una vez. En Chrome para Android puedes usar “Agregar a pantalla principal”.</p>
      ${DISCLAIMER}`;
  },

  ficha() {
    return `
      <h1>Ficha técnica</h1>
      <div class="card small">${esc(VERSION_NOTE)}</div>
      ${SPECS.map((g) => `
        <div class="card"><h2 style="margin-top:0">${g.g}</h2><dl class="spec">
          ${g.items.map((it) => `<dt>${esc(it.k)}</dt><dd>${esc(it.v)}</dd>${it.nota ? `<div class="note">${esc(it.nota)}</div>` : ''}${src(it.s)}`).join('')}
        </dl></div>`).join('')}`;
  },

  mantenimiento() {
    return `
      <h1>Mantenimiento</h1>
      <p class="muted">Intervalos del manual del Uno 2011–2012 (su plan es el de Argentina) y de talleres. Para ver qué toca en cada kilometraje, usa el plan interactivo del <a href="#manual">Manual</a>. Confirma con tu taller para tu 2020.</p>
      ${MAINTENANCE.map((m) => `<div class="card"><h3 style="margin-top:0">${esc(m.item)}</h3><p><b>${esc(m.cada)}</b></p>${m.nota ? `<div class="note">${esc(m.nota)}</div>` : ''}${src(m.s)}</div>`).join('')}
      <a class="btn" href="#bitacora">📓 Anotar un mantenimiento</a>`;
  },

  fusibles() {
    return `
      <h1>Fusibles</h1>
      <div class="card small"><b>Dónde está:</b> en el compartimiento del motor, en una caja negra montada encima de la batería (lado del conductor). El número de cada fusible está dibujado en el lado de adentro de la tapa. Hay además un fusible de 50 A del desempañador fuera de la caja, junto al borne positivo de la batería. La misma tabla aparece en los manuales 2010, 2011 y 2012; en tu 2020 compara con la tapa antes de sacar un fusible. Las filas resaltadas importan cuando el motor no arranca.</div>
      <div class="card">
        <table><thead><tr><th>N°</th><th>Tipo</th><th>Qué alimenta</th></tr></thead><tbody>
        ${FUSES.map(([n, a, f, k]) => `<tr class="${k ? 'key' : ''}"><td><b>${n}</b></td><td>${a}</td><td>${esc(f)}</td></tr>`).join('')}
        </tbody></table>${src(['M1', 'M2', 'S6'])}
      </div>
      <a class="btn" href="#sim3d?s=auto&h=fusibles">🧊 Ver dónde está la caja en 3D</a>
      <div class="card">
        <h3 style="margin-top:0">Cómo revisar un fusible</h3>
        <ol class="list-plain">
          <li>Quita la llave del contacto.</li>
          <li>Saca el fusible con la pinza de la caja y míralo a contraluz. Si el hilo de metal está cortado, está quemado.</li>
          <li>Cámbialo solo por otro del mismo amperaje. Si se vuelve a quemar, hay un cortocircuito: llévalo al electricista.</li>
          <li>Puedes usar la cámara del celular con linterna y zoom para verlo mejor: <a href="#camara">📷 Cámara</a>.</li>
        </ol>
      </div>`;
  },

  fallas() {
    return `
      <h1>Fallas comunes del motor Fire / Evo</h1>
      <p class="muted">Lo que reportan los talleres brasileños para esta familia de motores.</p>
      ${COMMON_FAILURES.map((f) => `<div class="card"><h3 style="margin-top:0">${esc(f.t)}</h3><p>${esc(f.sint)}</p>${src(f.s)}</div>`).join('')}
      <a class="btn" href="#sim3d">🧊 Ver simulaciones 3D</a>`;
  },

  gasolina() {
    const F = FUEL_BOLIVIA;
    return `
      <h1>Gasolina en Bolivia 2025–2026</h1>
      ${F.resumen.map((r) => `<div class="card"><h3 style="margin-top:0">${esc(r.t)}</h3><p>${esc(r.d)}</p>${src(r.s)}</div>`).join('')}
      <h2>Por dónde pasa la gasolina</h2>
      <div class="card">${FUEL_SVG}</div>
      <h2>Piezas que suelen sufrir</h2>
      ${F.piezas.map((p) => `<div class="card"><b>${esc(p.p)}</b><p>${esc(p.d)}</p></div>`).join('')}
      <h2>Síntomas típicos</h2>
      <div class="card"><ul class="list-plain">${F.sintomas.map((s) => `<li>${esc(s)}</li>`).join('')}</ul><div class="note">${esc(F.sintomasNota)}</div></div>
      <div class="row"><a class="btn" href="#sim3d?s=combustible">🧊 Ver la simulación 3D de combustible</a><a class="btn" href="#noarranca">🔑 Guía: no arranca</a></div>`;
  },

  tablero() {
    return `
      <h1>Luces del tablero</h1>
      <div id="cluster"></div>
      <p class="muted">Toca una luz para ver qué significa. Los dibujos son versiones simplificadas de los símbolos estándar; tu tablero puede verse un poco distinto. Con la <a href="#camara">cámara</a> puedes medir el color de una luz.</p>
      <div class="lights">
        ${LIGHTS.map((l) => `<button class="light ${l.c}" data-id="${l.id}">${ICONS[l.id]}<span class="n">${esc(l.n)}</span></button>`).join('')}
      </div>
      <div id="lightInfo" class="card"><p class="muted">Toca un símbolo.</p></div>
      <div class="card small"><b>Colores:</b> rojo = detente o revisa ya; ámbar = atención, revisa pronto; verde y azul = solo informan.</div>`;
  },

  fuentes() {
    return `
      <h1>Fuentes</h1>
      <p class="muted">Todo dato de la app lleva el código de su fuente. Si algo no se pudo confirmar, la app lo dice.</p>
      ${Object.entries(SOURCES).map(([k, s]) => `<div class="card small"><b>${k}</b> · ${s.u ? `<a href="${s.u}" target="_blank" rel="noopener">${esc(s.t)}</a>` : esc(s.t)}</div>`).join('')}
      <div class="card small"><b>Sobre S13:</b> es el manual del primer Uno europeo (1983–1995), con motores 903, FIRE 999/1108, 1301 y 1372 a carburador o inyección vieja. Tu Uno Way 2020 es otra generación con el motor 1.4 Fire Evo, así que no lo usé para verificar medidas, capacidades, torques ni fusibles: esos datos siguen saliendo de tus manuales M1 y M2. De S13 solo se tomaron consejos generales (bujías, batería, correa, culata), en el Manual de la app.</div>
      <div class="card small">Los manuales M1 y M2 son los que compartiste; en la app se resumen con palabras propias, sin copiar su texto ni sus imágenes.</div>
      <div class="card small">Dibujos, íconos, sonidos de ejemplo y modelos 3D: hechos a mano para esta app. Motor 3D: <a href="https://threejs.org" target="_blank" rel="noopener">three.js</a> (licencia MIT).</div>`;
  },
};

// ---------- Guía "no arranca" ----------
const TREE = {
  start: { q: '¿El motor gira cuando das arranque?', a: [['Sí, gira normal', 'bomba'], ['Gira lento o casi nada', 'lento'], ['Solo hace clic o nada', 'clic']] },
  lento: { r: 'Probable batería descargada, bornes sulfatados o motor de arranque débil.', d: 'Mide el arranque con la herramienta de sonido (modo “Arranque”): si da menos de unas 150 rpm, es eléctrico. Revisa bornes con la cámara. Con menos de 10 V al dar arranque el módulo puede fallar (S3).', links: [['#sonido', '🎙️ Medir el arranque'], ['#sim3d?s=arranque', '🧊 Simulación: arranque']] },
  clic: { r: 'Batería muy baja, borne suelto o motor de arranque / relé.', d: 'Revisa que los bornes estén firmes y sin polvo blanco o verde. Si las luces del tablero se apagan al dar arranque, es la batería.', links: [['#camara', '📷 Mirar los bornes'], ['#sim3d?s=arranque', '🧊 Simulación: arranque'], ['#sim3d?s=auto&h=bateria', '🧊 Dónde está la batería']] },
  bomba: { q: 'Al dar contacto (sin arrancar), ¿se escucha un zumbido de 2 a 3 segundos atrás?', a: [['Sí, se escucha', 'olor'], ['No se escucha', 'sinbomba']] },
  sinbomba: { r: 'La bomba no recibe corriente: interruptor de corte por golpe, fusible, relé o bomba.', d: 'Primero, si tu versión lo trae, revisa el interruptor de corte de gasolina: según el manual está abajo junto al marco de la puerta del pasajero o bajo el tablero cerca de los pedales, y se reactiva con su botón si no huele a gasolina. Luego revisa los fusibles F21 (15A, bomba) y F18 (10A, módulo). Si están bien, el taller prueba el relé y la bomba.', links: [['#sim3d?s=auto&h=inercial', '🧊 Dónde está el interruptor'], ['#fusibles', '⚡ Fusibles'], ['#sonido', '🎙️ Escuchar la bomba']] },
  olor: { q: 'Después de 5 a 10 segundos de dar arranque, ¿huele a gasolina por el escape?', a: [['No huele', 'nogas'], ['Sí huele', 'chispa']] },
  nogas: { q: 'La bomba suena pero no llega gasolina. ¿El auto se apagó de golpe mientras andaba?', a: [['Sí, se apagó andando', 'apagoandando'], ['No, simplemente no arrancó', 'combustible']] },
  apagoandando: { r: 'Hay dos sospechosos principales: falta de gasolina (filtro, bomba, inyectores) o la correa dentada cortada.', d: 'Si la correa se corta, el motor se apaga andando y después gira (a veces más liviano o con sonido parejo) pero no arranca. El taller lo verifica mirando si el árbol de levas gira al dar arranque; con la herramienta de cámara “¿Se mueve?” puedes apuntar a la pieza mientras otra persona da arranque. No sigas dando arranque muchas veces ni lo remolques en cambio para hacerlo arrancar hasta descartarlo: si la correa está cortada, girar el motor puede doblar válvulas. Si el consumo instantáneo del tablero subía mientras giraba, la computadora ve el giro y manda pulsos a los inyectores; entonces el sensor de rotación y la computadora probablemente están bien y lo que falta es gasolina con presión o chispa. También revisa el fusible F22 (20A): alimenta inyectores y bobina juntos; si se quema, no hay ni gasolina ni chispa.', links: [['#sim3d?s=motor', '🧊 Simulación: correa cortada'], ['#camara', '📷 Detector de movimiento'], ['#fusibles', '⚡ Fusible F22'], ['#sim3d?s=auto&h=correa', '🧊 Dónde está la correa'], ['#obd', '🔌 Leer códigos por Bluetooth'], ['#caso', '🧩 Lo aprendido de tu falla']] },
  combustible: { r: 'Falta presión de gasolina: filtro tapado, bomba débil, malla del tanque tapada o inyectores con gomas.', d: 'La bomba puede sonar y aun así no dar presión. Lo seguro es medir la presión con manómetro en la manguera del riel: como guía, unos 3,5–4,2 bar (medido en otro auto con el mismo motor, no es el dato oficial); cerca de cero es falla segura. Otra prueba de taller: un poco de spray de arranque en la entrada de aire; si explota unos segundos y se apaga, falta gasolina. Hay dos filtros: el colador dentro del tanque y el filtro en la línea. Revisa también F22 (inyectores y bobina). Con la gasolina de 2025–2026, el filtro es el primer sospechoso.', links: [['#sim3d?s=combustible', '🧊 Simulación: combustible'], ['#sim3d?s=auto&h=filtrogas', '🧊 Dónde está el filtro'], ['#gasolina', '⛽ Gasolina en Bolivia'], ['#caso', '🧩 Pruebas paso a paso']] },
  chispa: { q: 'Huele a gasolina, así que llega combustible. ¿La luz de la llave queda encendida o parpadea en el tablero?', a: [['Sí, parpadea o queda encendida', 'inmo'], ['No', 'sinchispa']] },
  inmo: { r: 'El inmovilizador no reconoce la llave.', d: 'Prueba con la llave de repuesto. Si arranca, el chip de la llave principal falló.', links: [['#tablero', '🚨 Luces del tablero']] },
  sinchispa: { r: 'Probable falta de chispa o motor ahogado.', d: 'Revisa F22 (bobina e inyectores). Puede ser la bobina (una pieza con cables para los 4 cilindros; a veces vuelve a arrancar tras enfriarse 10–15 minutos), su conector, el relé principal, el sensor de rotación (sin su señal no arranca, S3) o bujías mojadas. Si tiene alarma no original, también puede cortar la bobina. No pises el acelerador a fondo dando arranque varias veces. Si se apagó andando, descarta también la correa dentada.', links: [['#sim3d?s=motor', '🧊 Simulación: motor 4 tiempos'], ['#fusibles', '⚡ Fusibles'], ['#caso', '🧩 Pruebas paso a paso']] },
};

function renderTree(node = 'start', path = []) {
  const n = TREE[node];
  const crumbs = path.map((p) => `<li>${esc(p)}</li>`).join('');
  let body;
  if (n.q) {
    body = `<div class="card step"><h2 style="margin-top:0">${esc(n.q)}</h2><div class="answers">${n.a.map(([t, to]) => `<button class="btn" data-to="${to}" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div></div>`;
  } else {
    body = `<div class="card step"><span class="pill warn">Resultado</span><h2>${esc(n.r)}</h2><p>${esc(n.d)}</p><div class="row">${n.links.map(([h, t]) => `<a class="btn small" href="${h}">${t}</a>`).join('')}</div></div>`;
  }
  view.innerHTML = `
    <h1>No arranca: guía paso a paso</h1>
    <div class="card small">Si la luz roja de aceite se encendió <b>mientras andaba, antes</b> de que se apagara, no sigas dando arranque: revisa el nivel con la varilla primero. Si apareció <b>justo cuando se apagó</b>, es normal: la bomba de aceite deja de girar con el motor. Mientras no descartes la correa dentada, no lo remolques en cambio para hacerlo arrancar.</div>
    ${crumbs ? `<details><summary>Tus respuestas</summary><ol class="list-plain small">${crumbs}</ol></details>` : ''}
    ${body}
    <div class="row">${path.length ? '<button class="btn small" id="restart">↺ Empezar de nuevo</button>' : ''}</div>
    ${DISCLAIMER}`;
  view.querySelectorAll('[data-to]').forEach((b) => b.onclick = () => renderTree(b.dataset.to, [...path, `${n.q} → ${b.dataset.t}`]));
  const r = $('#restart'); if (r) r.onclick = () => renderTree();
}

// ---------- Bitácora ----------
const LOG_KEY = 'uno-bitacora-v1';
const loadLog = () => { try { return JSON.parse(localStorage.getItem(LOG_KEY)) || []; } catch { return []; } };
const saveLog = (l) => localStorage.setItem(LOG_KEY, JSON.stringify(l));

function renderLog() {
  const log = loadLog().sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''));
  view.innerHTML = `
    <h1>Bitácora</h1>
    <p class="muted">Se guarda solo en este celular.</p>
    <form id="logForm" class="card form-grid">
      <div><label>Fecha</label><input type="date" name="fecha" required value="${new Date().toISOString().slice(0, 10)}"></div>
      <div><label>Kilometraje</label><input type="number" name="km" inputmode="numeric" placeholder="ej. 85000"></div>
      <div class="full"><label>Qué se hizo o qué pasó</label><textarea name="txt" rows="2" required placeholder="ej. Cambio de filtro de gasolina"></textarea></div>
      <div><label>Costo (Bs)</label><input type="number" name="costo" inputmode="decimal"></div>
      <div><label>Taller</label><input name="taller"></div>
      <div class="full"><button class="btn primary">Guardar</button></div>
    </form>
    <div id="logList">${log.length ? log.map((e) => `
      <div class="card"><div class="row" style="justify-content:space-between"><b>${esc(e.fecha)}${e.km ? ` · ${Number(e.km).toLocaleString('es-BO')} km` : ''}</b><button class="btn small" data-del="${e.id}">Borrar</button></div>
      <p>${esc(e.txt)}</p><div class="small muted">${e.costo ? `Bs ${esc(e.costo)}` : ''} ${e.taller ? '· ' + esc(e.taller) : ''}</div></div>`).join('') : '<p class="muted">Todavía no hay anotaciones.</p>'}</div>
    ${log.length ? '<button class="btn small" id="exportLog">⬇️ Descargar bitácora (CSV)</button>' : ''}`;
  $('#logForm').onsubmit = (ev) => {
    ev.preventDefault();
    const d = Object.fromEntries(new FormData(ev.target));
    const l = loadLog(); l.push({ ...d, id: Date.now() }); saveLog(l); renderLog();
  };
  view.querySelectorAll('[data-del]').forEach((b) => b.onclick = () => {
    if (!confirm('¿Borrar esta anotación?')) return;
    saveLog(loadLog().filter((e) => String(e.id) !== b.dataset.del)); renderLog();
  });
  const ex = $('#exportLog');
  if (ex) ex.onclick = () => {
    const rows = [['fecha', 'km', 'trabajo', 'costo_bs', 'taller'], ...log.map((e) => [e.fecha, e.km, e.txt, e.costo, e.taller])];
    const csv = rows.map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' })); a.download = 'bitacora-uno.csv'; a.click();
  };
}

// ---------- Router ----------
async function route() {
  if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
  const id = (location.hash || '#inicio').slice(1).split('?')[0];
  document.querySelectorAll('.drawer a, .tabs a').forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + id));
  closeDrawer();
  window.scrollTo(0, 0);
  try {
    if (id === 'noarranca') renderTree();
    else if (id === 'bitacora') renderLog();
    else if (id === 'manual') { view.innerHTML = '<p class="muted">Cargando…</p>'; cleanup = (await import('./manual.js')).mount(view); }
    else if (id === 'caso') { view.innerHTML = '<p class="muted">Cargando…</p>'; cleanup = (await import('./caso.js')).mount(view); }
    else if (id === 'obd') { view.innerHTML = '<p class="muted">Cargando…</p>'; cleanup = (await import('./obd.js')).mount(view); }
    else if (id === 'camara') { view.innerHTML = '<p class="muted">Cargando…</p>'; cleanup = (await import('./camera.js')).mount(view); }
    else if (id === 'sonido') { view.innerHTML = '<p class="muted">Cargando…</p>'; cleanup = (await import('./sound.js')).mount(view); }
    else if (id === 'sim3d') { view.innerHTML = '<p class="muted">Cargando el motor 3D…</p>'; cleanup = (await import('./sim3d.js')).mount(view); }
    else view.innerHTML = (pages[id] || pages.inicio)();
  } catch (e) {
    console.error(e);
    view.innerHTML = `<div class="card alert"><h3>No se pudo abrir esta sección</h3><p class="small">${esc(e.message || e)}</p></div>`;
  }
  if (id === 'tablero') {
    const cl = mountCluster($('#cluster'));
    cleanup = () => cl.destroy();
    view.querySelectorAll('.light').forEach((b) => b.onclick = () => {
      cl.show(b.dataset.id); $('#cluster').scrollIntoView({ behavior: 'smooth', block: 'start' });
      view.querySelectorAll('.light').forEach((x) => x.classList.remove('sel')); b.classList.add('sel');
      const l = LIGHTS.find((x) => x.id === b.dataset.id);
      const m = MANUAL_LIGHTS[l.id];
      $('#lightInfo').innerHTML = `<span class="pill ${l.c === 'rojo' ? 'bad' : l.c === 'ambar' ? 'warn' : 'ok'}">${COLOR_LABEL[l.c]}</span><h3>${esc(l.n)}</h3><p>${esc(l.q)}</p>${m ? `<p class="small"><b>Según el manual del Uno:</b> ${esc(m)}</p>` : ''}`;
    });
  }
  view.focus({ preventScroll: true });
}

function closeDrawer() { $('#drawer').classList.remove('open'); $('#scrim').classList.remove('show'); }
$('#menuBtn').onclick = () => { $('#drawer').classList.add('open'); $('#scrim').classList.add('show'); };
$('#scrim').onclick = closeDrawer;
window.addEventListener('hashchange', route);
route();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

import { SOURCES, SPECS, VERSION_NOTE, MAINTENANCE, COMMON_FAILURES, FUSES, LIGHTS, FUEL_BOLIVIA } from './data.js?v=202612270805';
import { ICONS, COLOR_LABEL, CAR_SVG, FUEL_SVG } from './icons.js?v=202612270805';
import { MANUAL_LIGHTS } from './manual.js?v=202612270805';
import { mountCluster } from './cluster.js?v=202612270805';
import { VERSION } from './version.js?v=202612270805';
import { bindSearch } from './buscar.js?v=202612270805';
import { GUIDES } from './guias.js?v=202612270805';
import { getCar, carName, isFull, dataBanner, selectorHTML, bindSelector } from './modelo.js?v=202612270805';
import { fuseGoodBad, fuseColors, fuseBoxMap, engineBay } from './figs.js?v=202612270805';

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
    const car = getCar();
    const cont = Object.entries(GUIDES).filter(([g]) => { try { return (JSON.parse(localStorage.getItem(`uno-guia-${g}-v1`)) || []).length; } catch { return false; } });
    return `
      <h1>¿Qué le pasa a tu auto?</h1>
      <input id="q" type="search" class="bigsearch" placeholder="Busca: correa, rueda, no prende…" aria-label="Buscar una falla o una pieza" autocomplete="off">
      <div id="sug"></div>
      <p class="muted small">O toca lo que notas. Te hago preguntas simples, te digo qué revisar y cómo comprobar cada cosa.</p>
      <div class="card small row" style="justify-content:space-between;align-items:center"><span>Tu auto: <b>${esc(carName(car))}</b></span><a class="btn small" href="#mifiat">Cambiar</a></div>
      ${cont.length ? `<div class="card"><b>Seguir donde quedaste:</b> ${cont.map(([g, G]) => `<a class="btn small" href="#falla?s=${g}">${G.icon} ${esc(G.t)}</a>`).join(' ')}</div>` : ''}
      <div class="sym">${Object.entries(GUIDES).map(([g, G]) => `<a class="symb" href="#falla?s=${g}"><b>${G.icon}</b><span><strong>${esc(G.t)}</strong><small>${esc(G.sub || '')}</small></span></a>`).join('')}</div>
      
      `;
  },
  mifiat() {
    const full = isFull();
    return `
      <h1>Tu auto y sus datos</h1>
      ${selectorHTML()}<p class="small muted">La app tiene datos completos y revisados solo para el Uno Way 2020 con motor 1.4 Evo. Con otro modelo las guías por síntoma sirven igual, pero los números (fusibles, aceite, medidas) pueden cambiar: compáralos con el manual de tu auto.</p>
      <div class="card"><h3 style="margin-top:0">Dónde está cada pieza</h3><p class="small muted">Toca para ver el auto en 3D y tocar cada pieza.</p><a class="btn small" href="#sim3d?s=auto">🧊 Ver el auto en 3D</a></div>
      <h2 id="datosH">Datos ${full ? 'de tu Uno Way' : 'del Uno Way 2020 (referencia)'}</h2>
      <div class="list">
        <a class="li" href="#correa"><b>🔧</b><span>Correa dentada: dónde está y cuándo cambiarla</span></a>
        <a class="li" href="#correas"><b>🛞</b><span>Las 3 correas: cuál toca cambiar</span></a>
        <a class="li" href="#manual"><b>📘</b><span>Manual en fácil</span></a>
        <a class="li" href="#ficha"><b>📋</b><span>Ficha técnica</span></a>
        <a class="li" href="#mantenimiento"><b>🛠️</b><span>Mantenimiento</span></a>
        <a class="li" href="#fusibles"><b>⚡</b><span>Fusibles</span></a>
        <a class="li" href="#fallas"><b>⚠️</b><span>Fallas comunes</span></a>
        <a class="li" href="#gasolina"><b>⛽</b><span>Gasolina en Bolivia</span></a>
        <a class="li" href="#caso"><b>🧩</b><span>Caso real: Uno Way que no arrancaba</span></a>
        <a class="li" href="#fuentes"><b>🔗</b><span>Fuentes</span></a>
      </div>
      ${DISCLAIMER}
      <p class="muted small" style="text-align:center">Versión ${VERSION}</p>`;
  },
  herramientas() {
    return `
      <h1>Herramientas</h1>
      <p class="muted">Úsalas cuando una guía te lo pida, o para describirle mejor la falla al mecánico.</p>
      <div class="list">
        <a class="li" href="#obd"><b>🔌</b><span>Leer códigos de falla (OBD2 Bluetooth)</span></a>
        <a class="li" href="#tablero"><b>🚨</b><span>Qué significa cada luz del tablero</span></a>
        <a class="li" href="#camara"><b>📷</b><span>Revisar con la cámara (humo, fugas, correa)</span></a>
        <a class="li" href="#sonido"><b>🎙️</b><span>Grabar y analizar un ruido</span></a>
        <a class="li" href="#valvulas"><b>🩺</b><span>Válvulas: qué dice el sonido del arranque</span></a>
        <a class="li" href="#bitacora"><b>📓</b><span>Bitácora de arreglos</span></a>
      </div>`;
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
      <a class="btn" href="#correa">🔧 Correa dentada: ¿te toca cambiarla?</a> <a class="btn" href="#correas">🛞 Las 3 correas</a> <a class="btn" href="#bitacora">📓 Anotar un mantenimiento</a>`;
  },

  fusibles() {
    return `
      <h1>Fusibles</h1>
      <div class="card small"><b>Dónde está:</b> en el compartimiento del motor, en una caja negra montada encima de la batería (lado del conductor). El número de cada fusible está dibujado en el lado de adentro de la tapa. Hay además un fusible de 50 A del desempañador fuera de la caja, junto al borne positivo de la batería. La misma tabla aparece en los manuales 2010, 2011 y 2012; en tu 2020 compara con la tapa antes de sacar un fusible. Las filas resaltadas importan cuando el motor no arranca.</div>
      <div class="card"><h3>Dónde está y cómo revisarlos</h3>${engineBay('fusibles')}${fuseBoxMap()}<p class="small">Esquema aproximado: guíate siempre por el número dibujado en la tapa. Para un auto que gira y no arranca, mira primero <b>F21</b> (azul, 15 A, bomba), <b>F22</b> (amarillo, 20 A, inyectores y bobina) y <b>F18</b> (rojo, 10 A, módulo del motor).</p>${fuseGoodBad()}${fuseColors()}<a class="btn small" href="#noarranca">🔑 Guía paso a paso</a></div>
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
      ${COMMON_FAILURES.map((f) => `<div class="card"><h3 style="margin-top:0">${esc(f.t)}</h3><p>${esc(f.sint)}</p>${src(f.s)}</div>`).join('')}`;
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

// ---------- Bitácora ----------
const LOG_KEY = 'uno-bitacora-v1';
const loadLog = () => { try { return JSON.parse(localStorage.getItem(LOG_KEY)) || []; } catch { return []; } };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }; // fecha local, no UTC
const saveLog = (l) => localStorage.setItem(LOG_KEY, JSON.stringify(l));

function renderLog() {
  const log = loadLog().sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''));
  view.innerHTML = `
    <h1>Bitácora</h1>
    <p class="muted">Se guarda solo en este celular.</p>
    <form id="logForm" class="card form-grid">
      <div><label>Fecha</label><input type="date" name="fecha" required value="${today()}"></div>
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

// ---------- 3D dentro de cada pantalla ----------
let v3d = null; // { box, link, stop }
function closeV3d() { if (!v3d) return; try { v3d.stop && v3d.stop(); } catch (e) { console.error(e); } v3d.box.remove(); v3d.link.classList.remove('on'); v3d = null; }
// si la pantalla se redibuja (por ejemplo, al responder una guía), apaga el 3D que quedó fuera
new MutationObserver(() => { if (v3d && !v3d.box.isConnected) closeV3d(); }).observe(view, { childList: true, subtree: true });
view.addEventListener('click', async (ev) => {
  const a = ev.target.closest('a[href^="#sim3d"]'); if (!a) return;
  ev.preventDefault();
  if (v3d && v3d.link === a) { closeV3d(); return; }
  closeV3d();
  const q = new URLSearchParams(a.getAttribute('href').split('?')[1] || '');
  const host = a.closest('.row, .list, .step, p, li') || a;
  const box = document.createElement('div'); box.className = 'v3d';
  box.innerHTML = '<p class="muted small">Cargando el 3D…</p>';
  host.after(box); a.classList.add('on');
  v3d = { box, link: a, stop: null };
  const mine = v3d;
  try {
    const m = await import('./sim3d.js?v=202612270805');
    if (v3d !== mine) return;
    mine.stop = m.mount(box, { embed: true, scene: q.get('s') || 'auto', hot: q.get('h') });
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } catch (e) { box.innerHTML = `<p class="small">No se pudo abrir el 3D: ${esc(e.message || e)}</p>`; }
});

// ---------- Router ----------
let routeN = 0;
async function route() {
  const mine = ++routeN;
  // carga una sección; si mientras tanto se abrió otra, no la dibuja encima
  const load = async (imp, start) => {
    view.innerHTML = '<p class="muted">Cargando…</p>';
    const m = await imp;
    if (mine !== routeN) return false;
    cleanup = start(m);
    return true;
  };
  closeV3d();
  if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
  let id = (location.hash || '#inicio').slice(1).split('?')[0];
  if (!Object.hasOwn(pages, id) && !LOADED.includes(id)) id = 'inicio';
  const GROUP = { falla: 'inicio', noarranca: 'inicio', obd: 'herramientas', tablero: 'herramientas', camara: 'herramientas', sonido: 'herramientas', bitacora: 'herramientas', manual: 'mifiat', ficha: 'mifiat', mantenimiento: 'mifiat', fusibles: 'mifiat', fallas: 'mifiat', gasolina: 'mifiat', caso: 'mifiat', fuentes: 'mifiat', correa: 'mifiat', correas: 'mifiat', valvulas: 'herramientas' };
  document.querySelectorAll('.tabs a').forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + (GROUP[id] || id)));
  const root = ROOTS.includes(id);
  document.body.classList.toggle('root', root);
  $('#backBtn').hidden = root;
  $('#backBtn').dataset.up = '#' + (GROUP[id] || 'inicio');
  window.scrollTo(0, 0);
  view.classList.remove('enter'); void view.offsetWidth; view.classList.add('enter');
  try {
    if (id === 'noarranca' || id === 'falla') {
      const qs = new URLSearchParams(location.hash.split('?')[1] || ''), g = id === 'falla' ? qs.get('s') : 'noarranca';
      if (!await load(import('./asistente.js?v=202612270805'), (m) => m.mount(view, g || 'noarranca', qs.get('p')))) return;
    }
    else if (id === 'bitacora') renderLog();
    else if (id === 'correa') { if (!await load(import('./correa.js?v=202612270805'), (m) => m.mount(view))) return; }
    else if (id === 'correas') { if (!await load(import('./correas.js?v=202612270805'), (m) => m.mount(view))) return; }
    else if (id === 'valvulas') { if (!await load(import('./valvulas.js?v=202612270805'), (m) => m.mount(view))) return; }
    else if (id === 'manual') { if (!await load(import('./manual.js?v=202612270805'), (m) => m.mount(view))) return; if (!isFull()) view.insertAdjacentHTML('afterbegin', dataBanner()); }
    else if (id === 'caso') { if (!await load(import('./caso.js?v=202612270805'), (m) => m.mount(view))) return; }
    else if (id === 'obd') { if (!await load(import('./obd.js?v=202612270805'), (m) => m.mount(view))) return; }
    else if (id === 'camara') { if (!await load(import('./camera.js?v=202612270805'), (m) => m.mount(view))) return; }
    else if (id === 'sonido') { if (!await load(import('./sound.js?v=202612270805'), (m) => m.mount(view))) return; }
    else if (id === 'sim3d') { if (!await load(import('./sim3d.js?v=202612270805'), (m) => m.mount(view))) return; }
    else {
      view.innerHTML = pages[id]();
      if (['ficha', 'mantenimiento', 'fusibles', 'fallas'].includes(id) && !isFull()) view.insertAdjacentHTML('afterbegin', dataBanner());
      if (id === 'inicio') bindSearch(view);
      if (id === 'mifiat') bindSelector(view, () => { $('#datosH').textContent = isFull() ? 'Datos de tu Uno Way' : 'Datos del Uno Way 2020 (referencia)'; });
    }
  } catch (e) {
    console.error(e);
    if (mine !== routeN) return;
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
  const h1 = view.querySelector('h1');
  $('#title').textContent = TITLES[id] || (h1 ? h1.textContent.replace(/: te guío paso a paso$/, '').trim() : 'Mi Fiat');
  document.title = root ? 'Mi Fiat · Diagnóstico' : `${$('#title').textContent} · Mi Fiat`;
  view.focus({ preventScroll: true });
}
const LOADED = ['valvulas', 'falla', 'noarranca', 'bitacora', 'correa', 'correas', 'manual', 'caso', 'obd', 'camara', 'sonido', 'sim3d'];
const ROOTS = ['inicio', 'herramientas', 'mifiat'];
const TITLES = { inicio: 'Mi Fiat', herramientas: 'Mi Fiat', mifiat: 'Mi Fiat', sim3d: '3D', ficha: 'Ficha técnica', mantenimiento: 'Mantenimiento', fusibles: 'Fusibles', fallas: 'Fallas comunes', gasolina: 'Gasolina en Bolivia', tablero: 'Luces del tablero', fuentes: 'Fuentes', bitacora: 'Bitácora', camara: 'Cámara', sonido: 'Sonido', caso: 'Lo aprendido', manual: 'Manual', obd: 'Lector OBD2', valvulas: 'Válvulas por sonido', correa: 'Correa dentada', correas: 'Correas del motor' };
// pila propia para que "volver" nunca saque de la app
const stack = [location.hash || '#inicio'];
window.addEventListener('hashchange', () => {
  const h = location.hash || '#inicio';
  if (stack.length > 1 && stack[stack.length - 2] === h) stack.pop(); else if (stack[stack.length - 1] !== h) stack.push(h);
});
$('#backBtn').onclick = () => { if (stack.length > 1) history.back(); else location.hash = $('#backBtn').dataset.up; };
// instalar como app
let installEvt = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; $('#installBtn').hidden = false; });
$('#installBtn').onclick = async () => { if (!installEvt) return; installEvt.prompt(); await installEvt.userChoice; installEvt = null; $('#installBtn').hidden = true; };
window.addEventListener('appinstalled', () => { $('#installBtn').hidden = true; });

window.addEventListener('hashchange', route);
route();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((r) => r.update()).catch(() => {});
  // cuando llega una versión nueva, recarga una sola vez para mostrarla
  let reloaded = false; const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController && !reloaded) { reloaded = true; location.reload(); } });
}

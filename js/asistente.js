// Motor de guías paso a paso: cada guía (por síntoma) está en guias.js.
import { GUIDES } from './guias.js?v=202612240013';
import { carName, isFull, isDiesel } from './modelo.js?v=202612240013';

const enc = encodeURIComponent;
function realLinks(q) {
  if (!q || (!q.img && !q.vid)) return '';
  return `<div class="card small" style="background:#10161c;margin:.6rem 0">
    <b>Ver fotos y videos reales</b> <span class="muted">(se abren en Google y YouTube; en portugués de Brasil hay más material de este motor)</span>
    <div class="row" style="margin-top:.3rem">${q.img ? `<a class="btn small" target="_blank" rel="noopener" href="https://www.google.com/search?tbm=isch&q=${enc(q.img)}">🔎 Fotos reales</a>` : ''}${q.vid ? `<a class="btn small" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${enc(q.vid)}">▶️ Videos reales</a>` : ''}</div>
    <div class="muted" style="margin-top:.3rem">Fíjate que sea un Uno, Palio o Strada con motor Fire Evo 1.4 de 2010 en adelante: los Uno viejos (1983–2013) y los Firefly 1.0/1.3 son distintos. La app no puede comprobar sola que esas fotos coincidan.</div></div>`;
}
function compareBox(cmp) {
  if (!cmp) return '';
  return `<div class="card small" style="background:#10161c">
    <b>Compara con tu auto</b>
    <p class="muted">Saca una foto y la ves al lado del dibujo. La foto queda solo en tu celular; no se sube a ningún lado.</p>
    <label class="btn small" style="display:inline-flex;cursor:pointer">📷 Sacar o elegir foto<input type="file" accept="image/*" capture="environment" data-cmp hidden></label>
    <div data-cmpout style="margin-top:.4rem"></div>
    <p style="margin:.3rem 0 .1rem"><b>En qué fijarte:</b></p><ul class="list-plain">${cmp.map((c) => `<li>☐ ${c}</li>`).join('')}</ul></div>`;
}

export function mount(el, gid = 'noarranca', startAt = null) {
  const G = GUIDES[gid] || GUIDES.noarranca;
  const STEPS = G.steps, RESULTS = G.results, KEY = `uno-guia-${gid}-v1`;
  const full = isFull(), diesel = isDiesel();
  let path = []; // [[stepId, answerLabel, nextId]]
  try { path = JSON.parse(localStorage.getItem(KEY) || (gid === 'noarranca' ? localStorage.getItem('uno-asistente-v1') : 'null')) || []; } catch { path = []; }
  // las guías cambian entre versiones: conserva solo los pasos guardados que siguen existiendo
  const valid = Array.isArray(path) ? path.findIndex((x, i) => !Array.isArray(x) || !(STEPS[x[0]]?.a || []).some(([l, n]) => l === x[1] && n === x[2]) || (i > 0 && path[i - 1][2] !== x[0])) : 0;
  if (valid >= 0) path = Array.isArray(path) ? path.slice(0, valid) : [];
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(path)); } catch { /* sin almacenamiento */ } };
  // empezar directo en un paso (por ejemplo, la prueba de la correa)
  let start = 'inicio';
  if (startAt && (STEPS[startAt] || RESULTS[startAt])) { start = startAt; path = []; }
  const current = () => (path.length ? path[path.length - 1][2] : start);

  function loadMyCase() {
    path = [];
    let id = 'inicio';
    for (const [sid, label] of G.example.path) { const a = STEPS[sid].a.find((x) => x[0] === label); path.push([sid, label, a[1]]); id = a[1]; }
    save(); render(true);
    return id;
  }

  function stepHTML(id) {
    const s = STEPS[id];
    return `<div class="card step" id="cur">
      <span class="pill">Paso ${path.length + 1}</span>
      <h2 style="margin:.4rem 0">${s.t}</h2>
      ${s.stop ? `<div class="card alert small" style="margin:.4rem 0"><b>⛔ ${s.stop}</b></div>` : ''}
      ${s.why ? `<p class="small">💡 ${s.why}</p>` : ''}
      ${s.uno && !full ? `<p class="small"><span class="pill warn">Tu modelo</span> ${s.uno}</p>` : ''}
      ${s.diesel && diesel ? `<p class="small"><span class="pill bad">Diésel</span> ${s.diesel}</p>` : ''}
      <h4 style="margin:.5rem 0 .2rem">Cómo verificarlo</h4>
      <ol class="small">${s.how.map((h) => `<li>${h}</li>`).join('')}</ol>
      <p class="small"><b>Necesitas:</b> ${s.need} · <b>Tiempo:</b> ${s.time}</p>
      ${s.care ? `<p class="small"><span class="pill warn">Cuidado</span> ${s.care}</p>` : ''}
      ${s.fig ? `<details open><summary><b>Ver dibujos: dónde está y cómo se ve</b></summary>${s.fig()}</details>` : ''}
      ${compareBox(s.cmp)}${realLinks(s.q)}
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
      ${r.stop ? `<div class="card alert small" style="margin:.4rem 0"><b>⛔ ${r.stop}</b></div>` : ''}
      <p>${r.why}</p>
      <h4 style="margin:.5rem 0 .2rem">Qué hacer, en este orden</h4>
      <ol>${r.do.map((d) => `<li>${d}</li>`).join('')}</ol>
      <p class="small"><b>Costo:</b> ${r.cost}</p>
      ${realLinks(r.q)}
      <div class="row">${(r.links || []).map(([h, t]) => `<a class="btn small" href="${h}">${t}</a>`).join('')}</div>
      <p class="muted small">Es una guía razonada, no un diagnóstico medido. Si un escáner muestra un código concreto, ese código manda.</p>
    </div>`;
  }

  function render(scroll) {
    const cur = current();
    const isRes = cur.startsWith('R_');
    const done = path.map(([sid, label], i) => `<li><button class="btn small" data-back="${i}" title="Volver a este paso">↩</button> ${STEPS[sid].t} <b>→ ${label}</b></li>`).join('');
    const total = Math.max(3, Object.keys(STEPS).length > 6 ? 8 : 3), pct = Math.min(100, Math.round((isRes ? total : path.length) / total * 100));
    el.innerHTML = `
      <h1>${G.icon} ${G.t}: te guío paso a paso</h1>
      <p class="small muted">Tu Fiat: ${carName()} · <a href="#mifiat">cambiar</a></p>
      <div class="card small">Empieza por lo más barato y fácil. En cada paso te digo qué revisar y cómo, y al final qué hacer.${G.intro ? ' ' + G.intro : ''}</div>
      <div class="row">
        ${G.example ? `<button class="btn ${path.length ? '' : 'primary'}" id="myCase">▶️ ${G.example.n}</button>` : ''}
        ${path.length || start !== 'inicio' ? '<button class="btn small" id="restart">↺ Empezar de cero</button>' : ''}
      </div>
      <div style="height:8px;background:#0c0f12;border-radius:4px;overflow:hidden;margin:.5rem 0"><div style="height:100%;width:${pct}%;background:${isRes ? '#3fbf7f' : '#4b9dff'}"></div></div>
      ${done ? `<details ${path.length <= 4 ? 'open' : ''}><summary>Lo que ya revisaste (${path.length})</summary><ol class="list-plain small">${done}</ol></details>` : ''}
      ${isRes ? resultHTML(cur) : stepHTML(cur)}
      <div class="disclaimer">Esta guía ayuda a ordenar las pruebas. No reemplaza a un mecánico. Antes de tocar el motor, apágalo y quita la llave.</div>`;
    el.querySelectorAll('[data-a]').forEach((b) => b.onclick = () => {
      const s = STEPS[cur], [label, next] = s.a[+b.dataset.a];
      if (next.startsWith('G_')) { location.hash = '#falla?s=' + next.slice(2); return; }
      path.push([cur, label, next]); save(); render(true);
    });
    el.querySelectorAll('[data-cmp]').forEach((inp) => inp.onchange = () => {
      const f = inp.files && inp.files[0]; if (!f) return;
      const out = inp.closest('.card').querySelector('[data-cmpout]');
      out.innerHTML = `<img src="${URL.createObjectURL(f)}" alt="Tu foto" style="width:100%;max-width:460px;border-radius:10px;display:block">`;
    });
    el.querySelectorAll('[data-back]').forEach((b) => b.onclick = () => { path = path.slice(0, +b.dataset.back); save(); render(true); });
    const r = el.querySelector('#restart'); if (r) r.onclick = () => { path = []; start = 'inicio'; save(); render(true); };
    const mc = el.querySelector('#myCase'); if (mc) mc.onclick = () => loadMyCase();
    if (scroll) { const c = el.querySelector('#cur'); if (c && c.scrollIntoView) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  }
  render(false);
  return () => {};
}

export const _test = { GUIDES };

// Las tres correas del motor: cuál cambiar según lo que pasa y cuándo se cambió cada una.
import { isFull, carName } from './modelo.js?v=202612240013';

const KEY = 'uno-correas-v1';
const enc = encodeURIComponent;

export const BELTS = [
  {
    id: 'dir', n: 'Correa de la dirección', icon: '🛞', code: '3PK905',
    moves: 'Mueve la bomba de la dirección hidráulica.',
    signs: ['El volante se pone duro de golpe, sobre todo al estacionar.', 'Chillido al girar el volante a fondo.', 'Correa suelta, fuera de su polea o cortada.'],
    ifBreaks: 'Puedes manejar despacio hasta un lugar seguro, pero el volante pesa mucho: cuidado en curvas y al estacionar.',
    years: 4, km: 40000,
  },
  {
    id: 'alt', n: 'Correa del alternador y del aire', icon: '🔋', code: '5PK1170',
    moves: 'Mueve el alternador (carga la batería) y el compresor del aire acondicionado.',
    signs: ['Se prende la luz roja de batería andando.', 'El aire acondicionado deja de enfriar.', 'Chirrido al arrancar en frío o al prender el aire.'],
    ifBreaks: 'La batería deja de cargarse y el auto se apagará en un rato. Apaga lo que no necesites y ve directo a un taller. Si además sube la temperatura, detente.',
    years: 4, km: 40000,
  },
  {
    id: 'dentada', n: 'Correa dentada (distribución)', icon: '⚙️', code: '129 dientes',
    moves: 'Sincroniza el motor por dentro. Va escondida detrás de una tapa plástica.',
    signs: ['Casi nunca avisa.', 'Si se corta: el auto se apaga de golpe y después gira pero no arranca.'],
    ifBreaks: 'No le des más arranque ni lo remolques en marcha: puede doblar válvulas. Llévalo en grúa.',
    years: 5, km: 60000, more: '#correa',
  },
];

const PROBLEMS = [
  { t: 'El volante se puso duro de golpe', b: 'dir' },
  { t: 'Chillido al girar el volante', b: 'dir' },
  { t: 'Luz de batería encendida andando', b: 'alt' },
  { t: 'El aire acondicionado no enfría', b: 'alt' },
  { t: 'Chirrido al arrancar en frío', b: 'alt', also: 'dir' },
  { t: 'Se apagó andando y ahora no arranca', b: 'dentada' },
];

export function mount(el) {
  let st; try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { st = {}; }
  // la correa dentada comparte sus datos con su pantalla propia
  let dk; try { dk = JSON.parse(localStorage.getItem('uno-correa-v1')) || {}; } catch { dk = {}; }
  st.dentada = { y: dk.year || '', k: dk.km || '' };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* sin almacenamiento */ } };
  const full = isFull();
  el.innerHTML = `
    <h1>Correas del motor</h1>
    ${full ? '' : `<div class="card alert small">Estos datos son del Uno Way 1.4 Evo con aire y dirección hidráulica. Tu ${carName()} puede tener otras correas.</div>`}
    <div class="card">
      <h3 style="margin-top:0">¿Qué te pasa?</h3>
      <p class="small muted">Toca lo que notas y te digo qué correa revisar.</p>
      <div class="row">${PROBLEMS.map((p, i) => `<button class="btn small" data-p="${i}">${p.t}</button>`).join('')}</div>
      <div id="pOut"></div>
    </div>
    <h2>Tus tres correas</h2>
    <p class="small muted">Anota cuándo cambiaste cada una y la app te dice cuándo toca la próxima. Se guarda solo en este celular.</p>
    ${BELTS.map((b) => `
      <div class="card belt" id="b-${b.id}">
        <h3 style="margin-top:0">${b.icon} ${b.n}</h3>
        <p class="small">${b.moves} <span class="muted">Medida de referencia: ${b.code}</span> <span class="pill warn">a confirmar</span></p>
        <div class="grid" style="grid-template-columns:1fr 1fr;gap:.5rem">
          <label class="small">Año del último cambio<input data-y="${b.id}" type="number" inputmode="numeric" min="2005" max="2035" value="${(st[b.id] || {}).y || ''}" style="width:100%"></label>
          <label class="small">Km desde ese cambio<input data-k="${b.id}" type="number" inputmode="numeric" min="0" step="1000" value="${(st[b.id] || {}).k || ''}" style="width:100%"></label>
        </div>
        <div data-out="${b.id}" style="margin-top:.4rem"></div>
        <details class="small"><summary>Señales de que falla y qué hacer</summary>
          <ul>${b.signs.map((x) => `<li>${x}</li>`).join('')}</ul>
          <p><b>Si se corta:</b> ${b.ifBreaks}</p>
        </details>
        ${b.more ? `<a class="btn small" href="${b.more}">🔧 Todo sobre la correa dentada</a>` : `<a class="btn small" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${enc(`troca ${b.id === 'dir' ? 'correia direção hidráulica' : 'correia alternador ar condicionado'} Fiat Uno Evo 1.4`)}">▶️ Videos del cambio</a>`}
      </div>`).join('')}
    <div class="card small">
      <p style="margin-top:0"><b>Sobre las medidas:</b> son las que te pasaron para tu Uno Way. Antes de comprar, compáralas con lo que dice impreso la correa vieja, o da el número de chasis en la tienda de repuestos.</p>
      <p><b>Sobre los plazos:</b> las correas de accesorios no tienen un plazo fijo en el manual; se revisan en cada servicio y se cambian si tienen grietas, brillo o chirrían. Aquí uso una guía de 4 años o 40.000 km <span class="pill warn">a confirmar</span>. Para la dentada, el plazo es cerca de 5 años o 60.000 km.</p>
    </div>`;

  const $ = (s) => el.querySelector(s);
  function status(b) {
    const y = +(el.querySelector(`[data-y="${b.id}"]`).value) || 0, k = +(el.querySelector(`[data-k="${b.id}"]`).value) || 0;
    st[b.id] = { y: y || '', k: k || '' }; save();
    if (b.id === 'dentada') { dk.year = y ? String(y) : ''; dk.km = k ? String(k) : ''; try { localStorage.setItem('uno-correa-v1', JSON.stringify(dk)); } catch { /* sin almacenamiento */ } }
    const out = el.querySelector(`[data-out="${b.id}"]`);
    if (y && (y < 1980 || y > new Date().getFullYear()) || k < 0) { out.innerHTML = '<p class="small muted">Revisa los datos: el año va con 4 cifras y no puede ser futuro, y los kilómetros no pueden ser negativos.</p>'; return; }
    if (!y && !k) { out.innerHTML = '<p class="small muted">Sin datos todavía.</p>'; return; }
    const d = new Date(), now = d.getFullYear() + d.getMonth() / 12;
    const p = Math.max(y ? (now - y) / b.years : 0, k / b.km);
    const cls = p >= 1 ? 'bad' : p >= 0.8 ? 'warn' : 'ok';
    out.innerHTML = `<p class="small" style="margin:0"><span class="pill ${cls}">${p >= 1 ? 'Toca cambiarla' : p >= 0.8 ? 'Cerca del cambio' : 'En plazo'}</span> Plazo de referencia: ${b.years} años o ${b.km.toLocaleString('es-BO')} km.</p>`;
  }
  el.querySelectorAll('[data-y],[data-k]').forEach((i) => i.oninput = () => status(BELTS.find((b) => b.id === (i.dataset.y || i.dataset.k))));
  BELTS.forEach(status);
  el.querySelectorAll('[data-p]').forEach((btn) => btn.onclick = () => {
    const p = PROBLEMS[+btn.dataset.p], b = BELTS.find((x) => x.id === p.b), also = p.also && BELTS.find((x) => x.id === p.also);
    el.querySelectorAll('[data-p]').forEach((x) => x.classList.toggle('on', x === btn));
    $('#pOut').innerHTML = `<div class="card" style="margin:.6rem 0 0"><p style="margin-top:0">Revisa la <b>${b.n.toLowerCase()}</b>${also ? ` y también la <b>${also.n.toLowerCase()}</b>` : ''}.</p><p class="small"><b>Si se corta:</b> ${b.ifBreaks}</p><a class="btn small" href="#b-${b.id}" data-jump="${b.id}">Ver esa correa</a></div>`;
    $('[data-jump]').onclick = (e) => { e.preventDefault(); el.querySelector(`#b-${b.id}`).scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  });
}

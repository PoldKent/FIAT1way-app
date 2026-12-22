// Modelo y motor elegidos por el dueño. Solo el Uno Way 1.4 Evo tiene datos verificados.
export const MODELS = [
  { id: 'unoway', n: 'Uno / Uno Way 1.4 Evo (2010–2021)', full: true },
  { id: 'uno', n: 'Uno, otras versiones' },
  { id: 'mobi', n: 'Mobi' },
  { id: 'palio', n: 'Palio / Palio Weekend' },
  { id: 'siena', n: 'Siena / Grand Siena' },
  { id: 'strada', n: 'Strada' },
  { id: 'argo', n: 'Argo' },
  { id: 'cronos', n: 'Cronos' },
  { id: 'punto', n: 'Punto / Idea' },
  { id: 'fiorino', n: 'Fiorino / Doblò' },
  { id: 'toro', n: 'Toro / Pulse / Fastback' },
  { id: 'otro', n: 'Otro Fiat' },
];
export const ENGINES = [
  { id: 'fireevo14', n: 'Fire Evo 1.4 8v (nafta)' },
  { id: 'fire', n: 'Fire 1.0 / 1.3 / 1.4 (más antiguo)' },
  { id: 'firefly', n: 'Firefly 1.0 / 1.3 (nuevo)' },
  { id: 'etorq', n: 'E.torQ 1.6 / 1.8' },
  { id: 'turbo', n: 'Turbo 1.0 / 1.3 (T200, T270)' },
  { id: 'diesel', n: 'Diésel (Multijet)' },
  { id: 'nose', n: 'No sé' },
];
const KEY = 'uno-modelo-v1';
export function getCar() {
  try { const c = JSON.parse(localStorage.getItem(KEY)); if (c && c.m) return c; } catch { /* sin datos */ }
  return { m: 'unoway', e: 'fireevo14' };
}
export function setCar(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* sin almacenamiento */ } }
export const carName = (c = getCar()) => `${(MODELS.find((x) => x.id === c.m) || MODELS[0]).n} · ${(ENGINES.find((x) => x.id === c.e) || ENGINES[6]).n}`;
export const isFull = (c = getCar()) => c.m === 'unoway' && c.e === 'fireevo14';
export const isDiesel = (c = getCar()) => c.e === 'diesel';

// Aviso para páginas con datos propios del Uno Way.
export function dataBanner() {
  if (isFull()) return '';
  return `<div class="card alert small"><b>Ojo:</b> estos datos son del Uno Way 1.4 Evo. Para tu ${carName()} pueden ser distintos: confírmalos en el manual de tu auto o en la tapa de la caja de fusibles. <a href="#mifiat">Cambiar modelo</a></div>`;
}

// Selector de modelo y motor.
export function selectorHTML() {
  const c = getCar();
  return `<div class="card">
    <h3 style="margin-top:0">🚗 Tu Fiat</h3>
    <label>Modelo<select id="carM">${MODELS.map((m) => `<option value="${m.id}" ${m.id === c.m ? 'selected' : ''}>${m.n}</option>`).join('')}</select></label>
    <label>Motor<select id="carE">${ENGINES.map((m) => `<option value="${m.id}" ${m.id === c.e ? 'selected' : ''}>${m.n}</option>`).join('')}</select></label>
    <p class="small" id="carNote"></p>
  </div>`;
}
export function bindSelector(root, onChange) {
  const m = root.querySelector('#carM'), e = root.querySelector('#carE'), note = root.querySelector('#carNote');
  const upd = (user) => {
    const c = { m: m.value, e: e.value }; setCar(c);
    note.innerHTML = isFull(c)
      ? '<span class="pill ok">Datos completos</span> Fusibles, medidas, manual y 3D verificados para este modelo.'
      : `<span class="pill warn">Datos generales</span> Las guías por síntoma sirven igual${c.e === 'diesel' ? ', salvo los pasos de chispa: un diésel no tiene bujías' : ''}. Los números de fusibles, medidas y capacidades del Uno Way pueden no ser los de tu auto: confírmalos en tu manual.`;
    if (user && onChange) onChange(c);
  };
  m.onchange = () => upd(true); e.onchange = () => upd(true); upd(false);
}

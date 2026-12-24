// Tablero de instrumentos simulado (dibujo propio, genérico): velocímetro, cuentavueltas,
// pantalla con nivel de gasolina y temperatura, y las luces de aviso.
import { ICONS } from './icons.js?v=202612240013';

const ROW = ['giro', 'motor', 'aceite', 'bateria', 'temp', 'freno', 'abs', 'airbag', 'llave', 'gasolina', 'cinturon', 'puerta', 'alta', 'antiniebla'];
const COLOR = { motor: '#ffb020', aceite: '#ff3b30', bateria: '#ff3b30', temp: '#ff3b30', freno: '#ff3b30', abs: '#ffb020', airbag: '#ff3b30', llave: '#ffb020', gasolina: '#ffb020', cinturon: '#ff3b30', puerta: '#ff3b30', alta: '#3d8bff', antiniebla: '#36d46b', giro: '#36d46b' };

function gauge(cx, cy, r, max, step, label, unit, id) {
  let ticks = '';
  const a0 = -225, a1 = 45;
  for (let v = 0; v <= max; v += step / 2) {
    const a = (a0 + (a1 - a0) * v / max) * Math.PI / 180;
    const major = v % step === 0;
    const r1 = r - (major ? 14 : 8);
    ticks += `<line x1="${cx + Math.cos(a) * r1}" y1="${cy + Math.sin(a) * r1}" x2="${cx + Math.cos(a) * (r - 3)}" y2="${cy + Math.sin(a) * (r - 3)}" stroke="${id === 'rpm' && v >= max * 0.85 ? '#ff3b30' : '#e9eef2'}" stroke-width="${major ? 2.4 : 1.2}"/>`;
    if (major) ticks += `<text x="${cx + Math.cos(a) * (r - 28)}" y="${cy + Math.sin(a) * (r - 28) + 4}" text-anchor="middle" font-size="11" fill="#e9eef2" font-family="system-ui">${id === 'rpm' ? v / 1000 : v}</text>`;
  }
  return `<g>
    <circle cx="${cx}" cy="${cy}" r="${r + 6}" fill="url(#bezel)"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#face)"/>
    ${ticks}
    <text x="${cx}" y="${cy + r * 0.45}" text-anchor="middle" font-size="10" fill="#9fb0bf" font-family="system-ui">${unit}</text>
    <text x="${cx}" y="${cy + r * 0.62}" text-anchor="middle" font-size="9" fill="#6e7f8e" font-family="system-ui">${label}</text>
    <g id="nd-${id}" style="transform-origin:${cx}px ${cy}px;transition:transform .5s cubic-bezier(.3,1.4,.5,1)">
      <polygon points="${cx - 3},${cy + 10} ${cx + 3},${cy + 10} ${cx + 1},${cy - r + 16} ${cx - 1},${cy - r + 16}" fill="#ff5a1f" filter="url(#glow)"/>
    </g>
    <circle cx="${cx}" cy="${cy}" r="8" fill="#22282e" stroke="#555" />
  </g>`;
}

export function mountCluster(host) {
  host.innerHTML = `
  <div class="card" style="padding:.6rem">
    <svg viewBox="0 0 520 250" style="width:100%;display:block" role="img" aria-label="Tablero de instrumentos simulado">
      <defs>
        <radialGradient id="face" cx="50%" cy="40%"><stop offset="0" stop-color="#1c232b"/><stop offset="1" stop-color="#07090c"/></radialGradient>
        <linearGradient id="bezel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d8790"/><stop offset=".5" stop-color="#2a2f35"/><stop offset="1" stop-color="#5a636b"/></linearGradient>
        <linearGradient id="hood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2026"/><stop offset="1" stop-color="#0b0e11"/></linearGradient>
        <linearGradient id="lcd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1a12"/><stop offset="1" stop-color="#051008"/></linearGradient>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <path d="M10 240 Q10 20 260 14 Q510 20 510 240 Z" fill="url(#hood)" stroke="#2c343c"/>
      ${gauge(130, 128, 92, 7000, 1000, 'x1000 rpm', 'RPM', 'rpm')}
      ${gauge(390, 128, 92, 180, 20, 'km/h', 'km/h', 'kmh')}
      <rect x="222" y="82" width="76" height="92" rx="8" fill="url(#lcd)" stroke="#2c3a30"/>
      <text id="lcdTxt" x="260" y="100" text-anchor="middle" font-size="12" fill="#7dffa8" font-family="monospace">--:--</text>
      <g id="fuelBars"></g><g id="tempBars"></g>
      <text x="236" y="168" font-size="8" fill="#5fae7a" font-family="system-ui">E   F</text>
      <text x="270" y="168" font-size="8" fill="#5fae7a" font-family="system-ui">C   H</text>
      <text id="lcdWarn" x="260" y="150" text-anchor="middle" font-size="13" font-weight="700" fill="#ff5a4f" font-family="monospace"></text>
      <g id="lights" transform="translate(28,210)"></g>
    </svg>
    <div class="row" style="margin-top:.5rem">
      <button class="btn small" data-act="mar">🔑 Dar contacto</button>
      <button class="btn small" data-act="arrancar">▶️ Arrancar</button>
      <button class="btn small" data-act="apagar">⏹️ Apagar</button>
    </div>
    <div class="row" style="margin-top:.3rem">
      <button class="btn small" data-sc="normal">Todo normal</button>
      <button class="btn small" data-sc="tuyo">Tu caso: gira y no arranca</button>
      <button class="btn small" data-sc="temp">Recalentamiento</button>
      <button class="btn small" data-sc="llave">Llave no reconocida</button>
      <button class="btn small" data-sc="alternador">Alternador no carga</button>
    </div>
    <p class="small" id="clusterMsg">Toca “Dar contacto” para ver qué luces deben encenderse y apagarse en un auto sano.</p>
    <p class="small muted">Tablero genérico dibujado para la app, basado en lo que describe el manual (pantalla con barras de gasolina y temperatura). El tuyo puede verse distinto.</p>
  </div>`;
  const $ = (s) => host.querySelector(s);
  const lightsG = $('#lights');
  lightsG.innerHTML = ROW.map((id, i) => `<g data-l="${id}" transform="translate(${i * 33},0) scale(.46)" style="color:${COLOR[id]};opacity:.08;transition:opacity .15s">${ICONS[id].replace(/width="56" height="56"/, 'width="64" height="64"')}</g>`).join('');
  const state = { on: new Set(), rpm: 0, kmh: 0, fuel: 4, temp: 1, warn: '', blink: new Set(), timers: [] };
  const setNeedle = (id, frac) => { const el = $(`#nd-${id}`); el.style.transform = `rotate(${-135 + 270 * frac}deg)`; };
  const draw = () => {
    lightsG.querySelectorAll('[data-l]').forEach((g) => { g.style.opacity = state.on.has(g.dataset.l) ? 1 : 0.08; g.style.filter = state.on.has(g.dataset.l) ? 'drop-shadow(0 0 6px currentColor)' : 'none'; });
    setNeedle('rpm', state.rpm / 7000); setNeedle('kmh', state.kmh / 180);
    $('#fuelBars').innerHTML = Array.from({ length: 8 }, (_, i) => `<rect x="${232 + i * 3.5}" y="${152 - i * 4}" width="2.6" height="${6 + i * 4}" fill="${i < state.fuel ? '#7dffa8' : '#163020'}"/>`).join('');
    $('#tempBars').innerHTML = Array.from({ length: 8 }, (_, i) => `<rect x="270" y="${154 - i * 6}" width="${14 + i}" height="3.6" fill="${i < state.temp ? (i >= 6 ? '#ff5a4f' : '#7dffa8') : '#163020'}"/>`).join('');
    $('#lcdWarn').textContent = state.warn;
    const d = new Date(); $('#lcdTxt').textContent = state.contact ? `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` : '';
  };
  const clear = () => { state.timers.forEach(clearTimeout); state.timers = []; clearInterval(state.blinker); };
  const later = (ms, fn) => state.timers.push(setTimeout(() => { fn(); draw(); }, ms));
  const msg = (t) => { $('#clusterMsg').textContent = t; };
  let scenario = 'normal';
  const blink = (ids) => { clearInterval(state.blinker); let v = true; state.blinker = setInterval(() => { ids.forEach((id) => (v ? state.on.add(id) : state.on.delete(id))); v = !v; draw(); }, 450); };

  // fin de la prueba de luces: se apagan las que solo se prenden unos segundos al dar contacto
  const endLampTest = () => { ['abs', 'airbag', 'cinturon', 'gasolina', 'temp'].forEach((x) => state.on.delete(x)); if (scenario !== 'llave') state.on.delete('llave'); else state.on.add('llave'); };
  function contact() {
    clear(); state.contact = true; state.rpm = 0; state.warn = '';
    state.on = new Set(ROW.filter((x) => !['giro', 'alta', 'antiniebla', 'puerta'].includes(x)));
    state.fuel = scenario === 'normal' ? 5 : 4; state.temp = 1;
    msg('Con la llave en MAR se encienden casi todas las luces para probarlas. La bomba de gasolina zumba unos segundos.');
    later(1500, endLampTest);
    later(1600, () => msg(scenario === 'llave' ? 'La luz de la llave queda encendida junto con la de motor: el auto no reconoce la llave y no arrancará. Vuelve a STOP y luego a MAR, o prueba la otra llave.' : 'Quedan encendidas batería, aceite, motor y freno de mano: es normal antes de arrancar. Al arrancar deben apagarse.'));
    draw();
  }
  function start() {
    if (!state.contact) contact();
    clear(); endLampTest();
    if (scenario === 'llave') { msg('El motor gira pero el inmovilizador no deja arrancar.'); state.rpm = 250; draw(); later(2500, () => { state.rpm = 0; }); return; }
    state.rpm = 250; draw(); msg('Dando arranque…');
    if (scenario === 'tuyo') {
      later(400, () => { state.rpm = 260; }); later(1200, () => { state.rpm = 230; }); later(2200, () => { state.rpm = 0; msg('El motor gira a velocidad de arranque pero no prende, y la luz de motor sigue encendida. Si se prendió el aviso de aceite justo al apagarse, es normal: la bomba de aceite se detiene con el motor. En la guía “No arranca” y en “Tu falla: lo aprendido” separas gasolina, chispa y correa dentada.'); });
      return;
    }
    later(900, () => { state.rpm = 1300; ['aceite', 'motor'].forEach((x) => state.on.delete(x)); state.on.delete('freno'); });
    later(1500, () => { state.rpm = 815; msg('Motor en ralentí cerca de 815 rpm, como indica el manual. La luz de batería puede tardar hasta 2,5 s en apagarse.'); });
    later(3000, () => {
      if (scenario !== 'alternador') state.on.delete('bateria'); else msg('La luz de batería quedó encendida: el alternador no está cargando. Te queda poco tiempo de manejo.');
      if (scenario === 'temp') {
        let k = 2; state.kmh = 30;
        const step = () => { state.temp = Math.min(8, ++k); if (state.temp >= 7) state.warn = 'TEMP'; if (state.temp >= 8) { state.warn = 'STOP'; state.on.add('temp'); blink(['temp']); msg('En la 7ª barra aparece TEMP y en la 8ª STOP con la luz roja: detente, deja el motor en marcha algo acelerado 2 a 3 minutos y, si no baja, apágalo y pide ayuda.'); } draw(); if (k < 8) later(700, step); };
        later(500, step);
      } else if (scenario !== 'alternador') { state.temp = 4; state.kmh = 0; }
    });
  }
  function stop() { clear(); state.contact = false; state.on = new Set(); state.rpm = 0; state.kmh = 0; state.warn = ''; state.temp = 1; msg('Motor apagado.'); draw(); }

  host.querySelectorAll('[data-act]').forEach((b) => b.onclick = () => ({ mar: contact, arrancar: start, apagar: stop }[b.dataset.act]()));
  host.querySelectorAll('[data-sc]').forEach((b) => b.onclick = () => {
    scenario = b.dataset.sc; host.querySelectorAll('[data-sc]').forEach((x) => x.classList.toggle('on', x === b));
    stop(); msg(`Escenario elegido. Toca “Dar contacto” y luego “Arrancar”.`);
  });
  draw();
  return {
    // encender una luz desde la lista de símbolos
    show(id) { clear(); state.contact = true; state.on = new Set([id]); state.warn = id === 'temp' ? 'STOP' : ''; if (id === 'temp') state.temp = 8; if (id === 'gasolina') state.fuel = 1; if (id === 'giro') blink(['giro']); draw(); },
    destroy: clear,
  };
}

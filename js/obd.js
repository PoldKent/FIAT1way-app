// Lector OBD2 por Bluetooth (Web Bluetooth + adaptador ELM327 Bluetooth LE) con modo demostración.
import { ELM, PIDS, describeDTC, mockTransport } from './obd-core.js?v=202612240013';

// Servicios que usan los adaptadores ELM327 Bluetooth LE más comunes.
const SERVICES = [0xfff0, 0xffe0, 0x18f0, 'e7810a71-73ae-499d-8c15-faa9aef0c3f2', '0000fff0-0000-1000-8000-00805f9b34fb'];

async function bleTransport() {
  const device = await navigator.bluetooth.requestDevice({ acceptAllDevices: true, optionalServices: SERVICES });
  const server = await device.gatt.connect();
  let writeCh = null, notifyCh = null;
  for (const uuid of SERVICES) {
    let svc;
    try { svc = await server.getPrimaryService(uuid); } catch { continue; }
    for (const ch of await svc.getCharacteristics()) {
      const p = ch.properties;
      if (!notifyCh && (p.notify || p.indicate)) notifyCh = ch;
      if (!writeCh && (p.write || p.writeWithoutResponse)) writeCh = ch;
    }
    if (writeCh && notifyCh) break;
  }
  if (!writeCh || !notifyCh) { device.gatt.disconnect(); throw new Error('Ese aparato no parece un adaptador OBD2 Bluetooth LE.'); }
  const dec = new TextDecoder(), enc = new TextEncoder();
  let cb = () => {}, closed = () => {};
  device.addEventListener('gattserverdisconnected', () => closed());
  notifyCh.addEventListener('characteristicvaluechanged', (e) => cb(dec.decode(e.target.value)));
  await notifyCh.startNotifications();
  return {
    name: device.name || 'Adaptador OBD2',
    device,
    async write(text) {
      const data = enc.encode(text);
      for (let i = 0; i < data.length; i += 20) {
        const part = data.slice(i, i + 20);
        if (writeCh.properties.writeWithoutResponse && writeCh.writeValueWithoutResponse) await writeCh.writeValueWithoutResponse(part);
        else await writeCh.writeValue(part);
      }
    },
    onData(fn) { cb = fn; },
    onClose(fn) { closed = fn; },
    disconnect() { try { device.gatt.disconnect(); } catch { /* ya desconectado */ } },
  };
}

function gauge(id, label, min, max, unit, zones) {
  const a0 = -210, a1 = 30, R = 46;
  const pt = (deg, r) => [60 + r * Math.cos(deg * Math.PI / 180), 62 + r * Math.sin(deg * Math.PI / 180)];
  const arc = (from, to, r) => { const [x0, y0] = pt(from, r), [x1, y1] = pt(to, r); return `M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`; };
  const ang = (v) => a0 + (a1 - a0) * Math.min(1, Math.max(0, (v - min) / (max - min)));
  const z = zones.map(([f, t, c]) => `<path d="${arc(ang(f), ang(t), R)}" stroke="${c}" stroke-width="7" fill="none"/>`).join('');
  let ticks = '';
  for (let i = 0; i <= 10; i++) { const d = a0 + (a1 - a0) * i / 10; const [x0, y0] = pt(d, 37), [x1, y1] = pt(d, i % 5 ? 40 : 34); ticks += `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="#bbb" stroke-width="${i % 5 ? 1 : 2}"/>`; }
  return `<div class="stat" style="text-align:center;min-width:0">
    <svg viewBox="0 0 120 116" width="100%" style="max-width:170px" data-gauge="${id}" data-min="${min}" data-max="${max}">
      <defs><radialGradient id="gf${id}" cx="50%" cy="40%"><stop offset="0" stop-color="#2a2f36"/><stop offset="1" stop-color="#111418"/></radialGradient></defs>
      <circle cx="60" cy="62" r="53" fill="url(#gf${id})" stroke="#444" stroke-width="2"/>
      <path d="${arc(a0, a1, R)}" stroke="#333a42" stroke-width="7" fill="none"/>${z}${ticks}
      <g class="needle" style="transform-origin:60px 62px;transition:transform .35s"><line x1="60" y1="62" x2="${(60 + 40).toFixed(1)}" y2="62" stroke="#ff4d3d" stroke-width="2.5" stroke-linecap="round"/></g>
      <circle cx="60" cy="62" r="5" fill="#ddd"/>
      <text x="60" y="90" text-anchor="middle" fill="#fff" font-size="14" font-weight="700" class="gv">--</text>
    </svg><small>${label} (${unit})</small></div>`;
}

function setGauge(root, id, v, digits = 0) {
  const svg = root.querySelector(`[data-gauge="${id}"]`);
  if (!svg) return;
  const min = +svg.dataset.min, max = +svg.dataset.max;
  const deg = -210 + 240 * Math.min(1, Math.max(0, ((v ?? min) - min) / (max - min)));
  svg.querySelector('.needle').style.transform = `rotate(${deg}deg)`;
  svg.querySelector('.gv').textContent = v == null ? '--' : (+v).toFixed(digits);
}

const LIVE = ['0C', '05', '42', '0B', '04', '11', '0F', '0E', '06', '07', '0D'];

export function mount(el) {
  const hasBT = typeof navigator !== 'undefined' && !!navigator.bluetooth;
  el.innerHTML = `
    <h1>🔌 Lector OBD2 por Bluetooth</h1>
    <div class="card alert">
      <h3>Qué adaptador necesitas</h3>
      <p>Esta página se conecta desde <b>Chrome en Android</b> a un adaptador <b>ELM327 Bluetooth LE (Bluetooth 4.0 o “BLE”)</b>. En la caja o en la descripción tiene que decir “Bluetooth 4.0”, “BLE” o “Low Energy”.</p>
      <p><b>No sirven</b> los adaptadores ELM327 de Bluetooth clásico (los que se emparejan con un PIN como 1234 desde los ajustes del celular) ni los de Wi-Fi: una página web no puede hablar con ellos. Tampoco funciona en iPhone ni en navegadores que no sean Chrome o Edge.</p>
      <p class="muted">Estado de este celular: ${hasBT ? '<span class="pill ok">Bluetooth web disponible</span>' : '<span class="pill warn">Este navegador no ofrece Bluetooth web</span> Puedes usar el modo demostración.'}</p>
    </div>
    <div class="card">
      <h3>Cómo conectarlo</h3>
      <div class="step"><b>1.</b> Busca el conector de diagnóstico: está bajo el tablero, del lado del conductor (ubicación aproximada). <a href="#sim3d?s=auto&h=obd">🧊 Verlo en 3D</a></div>
      <div class="step"><b>2.</b> Enchufa el adaptador con el auto apagado. Si no se enciende su luz, revisa el fusible F104 (15A). <a href="#fusibles">⚡ Fusibles</a></div>
      <div class="step"><b>3.</b> Gira la llave a <b>MAR</b> (contacto, sin arrancar). Activa el Bluetooth y la ubicación del celular.</div>
      <div class="step"><b>4.</b> Toca <b>Conectar adaptador</b> y elige el aparato en la lista (suele llamarse OBDII, IOS-Vlink, V-LINK, Vgate o parecido). No hace falta emparejarlo antes.</div>
      <p>
        <button class="btn primary" id="obdConnect" ${hasBT ? '' : 'disabled'}>🔵 Conectar adaptador</button>
        <button class="btn" id="obdDemo">🧪 Probar en modo demostración</button>
        <button class="btn small" id="obdDisc" hidden>Desconectar</button>
      </p>
      <p id="obdState" class="muted">Sin conectar.</p>
    </div>
    <div id="obdMain" hidden>
      <div class="card">
        <h3>Códigos de falla</h3>
        <p><button class="btn primary" id="obdRead">🔍 Leer códigos</button> <button class="btn" id="obdClear">🧹 Borrar códigos</button></p>
        <div id="obdCodes" class="muted">Toca “Leer códigos”.</div>
      </div>
      <div class="card">
        <h3>Datos en vivo</h3>
        <p class="muted">Con la llave en MAR verás temperatura y voltaje. Las revoluciones aparecen mientras das arranque o con el motor encendido.</p>
        <p><button class="btn" id="obdLive">▶️ Ver datos en vivo</button></p>
        <div class="grid" style="grid-template-columns:repeat(3,1fr);gap:.4rem">
          ${gauge('rpm', 'Revoluciones', 0, 7000, 'rpm', [[0, 5800, '#2f6f4f'], [5800, 7000, '#b8322a']])}
          ${gauge('temp', 'Refrigerante', 40, 130, '°C', [[40, 70, '#3b6fb6'], [70, 105, '#2f6f4f'], [105, 130, '#b8322a']])}
          ${gauge('volt', 'Voltaje', 8, 16, 'V', [[8, 11.8, '#b8322a'], [11.8, 15, '#2f6f4f'], [15, 16, '#b8322a']])}
        </div>
        <table class="tbl" id="obdTable" style="width:100%;margin-top:.6rem"></table>
        <p id="obdHint"></p>
      </div>
      <div class="card">
        <h3>Informe para el mecánico</h3>
        <label class="muted">Síntomas que quieres contarle al mecánico<textarea id="obdSym" rows="3" style="width:100%;margin-top:.3rem;background:#0c0f12;color:inherit;border:1px solid #333;border-radius:8px;padding:.4rem">Se apagó andando con aviso de presión. Gira pero no arranca. La bomba suena al dar contacto.</textarea></label>
        <p><button class="btn" id="obdCopy">📋 Copiar informe</button> <button class="btn" id="obdSave">💾 Descargar informe</button> <button class="btn small" id="obdLogBtn">Ver comunicación</button></p>
        <pre id="obdLog" hidden style="white-space:pre-wrap;font-size:.75rem;max-height:220px;overflow:auto;background:#0c0f12;padding:.5rem;border-radius:8px"></pre>
      </div>
    </div>
    <p class="disclaimer">El lector solo lee lo que informa el módulo del motor. Un código indica el circuito o sistema con problema, no siempre la pieza rota. Antes de cambiar piezas, confirma con un taller.</p>`;

  const $ = (s) => el.querySelector(s);
  let elm = null, tr = null, live = false, liveN = 0, alive = true;
  const blank = () => ({ codes: null, vals: {}, volt: null, info: null, demo: false });
  let last = blank();
  const logLines = [];
  const log = (t) => { logLines.push(t); if (logLines.length > 200) logLines.shift(); const p = $('#obdLog'); if (p) p.textContent = logLines.join('\n'); };
  const state = (t, cls) => { $('#obdState').innerHTML = cls ? `<span class="pill ${cls}">${t}</span>` : t; };

  async function start(transport, demo) {
    if (!alive) { transport.disconnect(); return; }
    if (tr) disconnect();
    // cada conexión empieza limpia: los datos de la demostración no se mezclan con los del auto
    tr = transport; last = blank(); last.demo = demo; logLines.length = 0; $('#obdLog').textContent = '';
    $('#obdCodes').textContent = 'Toca “Leer códigos”.'; $('#obdTable').innerHTML = ''; $('#obdHint').innerHTML = '';
    ['rpm', 'temp', 'volt'].forEach((g) => setGauge(el, g, null));
    const mine = elm = new ELM(transport, log);
    if (transport.onClose) transport.onClose(() => { if (alive && tr === transport) { disconnect(); state('Se cortó la conexión con el adaptador. Acércate, revisa que siga enchufado y vuelve a conectar.', 'warn'); } });
    state('Conectando con ' + transport.name + '…');
    const info = await mine.init();
    if (!alive || elm !== mine) return;
    last.info = info;
    if (!info.ok) state(`${transport.name} responde, pero el auto no contesta. Revisa que la llave esté en MAR y vuelve a intentar.`, 'warn');
    else state(`Conectado: ${transport.name}${demo ? ' (datos inventados para probar)' : ''}`, 'ok');
    $('#obdMain').hidden = false; $('#obdDisc').hidden = false;
    try { const v = await mine.voltage(); if (!alive || elm !== mine) return; last.volt = v; if (last.volt) setGauge(el, 'volt', last.volt, 1); } catch { /* opcional */ }
  }

  $('#obdConnect').onclick = async () => {
    try { await start(await bleTransport(), false); }
    catch (e) {
      if (!alive) return;
      if (tr && !last.info) disconnect(); // el adaptador no respondió: no lo deja tomado
      if (e && e.name === 'NotFoundError') state('No elegiste ningún aparato. Si tu adaptador no aparece en la lista, probablemente es de Bluetooth clásico y no sirve para esta página.', 'warn');
      else state('No se pudo conectar: ' + (e.message || e), 'bad');
    }
  };
  $('#obdDemo').onclick = async () => { await start(mockTransport(), true); };
  function disconnect() { stop(); const t = tr; tr = null; elm = null; t?.disconnect(); $('#obdMain').hidden = true; $('#obdDisc').hidden = true; }
  $('#obdDisc').onclick = () => { disconnect(); state('Desconectado.'); };

  function renderCodes({ stored, pending, pendingOk = true }) {
    const noPend = pendingOk ? '' : '<p class="muted">No se pudieron leer los códigos pendientes; solo se muestran los guardados.</p>';
    const all = [...stored.map((c) => ['Guardado', c]), ...pending.map((c) => ['Pendiente', c])];
    if (!all.length) { $('#obdCodes').innerHTML = '<p><span class="pill ok">Sin códigos</span> El módulo no tiene fallas guardadas. Si el auto igual no arranca, la causa puede ser mecánica (correa dentada, presión de gasolina) que no siempre deja código.</p>' + noPend; return; }
    const items = all.map(([kind, c]) => { const d = describeDTC(c); return { kind, ...d }; });
    items.sort((a, b) => (b.r ? 1 : 0) - (a.r ? 1 : 0));
    const anyR = items.some((i) => i.r);
    $('#obdCodes').innerHTML = (anyR ? '<p><span class="pill bad">Atención</span> Hay códigos que pueden explicar que el motor gire y no arranque. Están primero.</p>' : '') +
      items.map((i) => `<div class="step"><b>${i.code}</b> <span class="pill ${i.kind === 'Guardado' ? 'warn' : ''}">${i.kind}</span> ${i.r ? '<span class="pill bad">Puede impedir el arranque</span>' : ''}<br>${i.d}${i.x ? `<br><span class="muted">${i.x}</span>` : ''}</div>`).join('') +
      '<p class="muted">“Guardado” prendió la luz de falla. “Pendiente” es algo que el módulo vio pero todavía no confirmó. <a href="#caso">🧩 Pruebas paso a paso para tu falla</a></p>' + noPend;
  }

  $('#obdRead').onclick = async () => {
    if (!elm) return;
    $('#obdCodes').textContent = 'Leyendo…';
    const mine = elm;
    try { const r = await mine.dtcs(); if (!alive || elm !== mine) return; last.codes = r; renderCodes(r); }
    catch (e) { if (!alive || elm !== mine) return; last.codes = null; $('#obdCodes').textContent = 'No se pudo leer: ' + e.message; }
  };

  $('#obdClear').onclick = async () => {
    if (!elm) return;
    const ok = confirm('¿Borrar los códigos de falla?\n\nAntes de borrar, copia el informe para el mecánico: los códigos se pierden y el módulo también reinicia sus aprendizajes. La luz vuelve a prenderse si la falla sigue.\n\nHazlo con la llave en MAR y el motor apagado.');
    if (!ok) return;
    try { const done = await elm.clear(); $('#obdCodes').innerHTML = done ? '<p><span class="pill ok">Códigos borrados</span> Vuelve a leerlos después de andar un poco para ver si regresan.</p>' : '<p><span class="pill warn">El módulo no confirmó el borrado.</span> Revisa que el motor esté apagado y la llave en MAR.</p>'; last.codes = null; }
    catch (e) { $('#obdCodes').textContent = 'No se pudo borrar: ' + e.message; }
  };

  function fmt(pid, v) {
    if (v == null) return '—';
    if (typeof v === 'object') return `${v.v} · ${v.extra}`;
    const d = PIDS[pid].u === 'V' ? 1 : (PIDS[pid].u === '%' ? 0 : 0);
    return `${(+v).toFixed(d)} ${PIDS[pid].u}`;
  }
  function renderTable() {
    const rows = ['01', ...LIVE].filter((p) => p in last.vals).map((p) => {
      const v = last.vals[p]; const w = typeof v === 'number' && PIDS[p].warn && PIDS[p].warn(v);
      return `<tr><td>${PIDS[p].n}</td><td style="text-align:right">${w ? '<span class="pill warn">' : ''}${fmt(p, v)}${w ? '</span>' : ''}</td></tr>`;
    });
    $('#obdTable').innerHTML = rows.join('');
    const h = [], rpm = last.vals['0C'], v = last.vals['42'] ?? last.volt, map = last.vals['0B'], st = last.vals['06'], lt = last.vals['07'];
    if (typeof rpm === 'number' && rpm > 0 && rpm < 150) h.push('El motor gira muy lento al dar arranque: suele ser batería débil o bornes sucios.');
    if (typeof rpm === 'number' && rpm >= 150 && rpm < 400) h.push('Lectura de arranque: el módulo ve girar el motor, así que el sensor del cigüeñal está dando señal.');
    if (typeof v === 'number' && v < 11.8) h.push(`Voltaje bajo (${v.toFixed(1)} V). Con menos de 10 V durante el arranque, el módulo y la bomba pueden no funcionar bien.`);
    if (typeof map === 'number' && typeof rpm === 'number' && rpm > 150 && rpm < 400 && map > 85) h.push('El múltiple casi no hace vacío al dar arranque. Puede ser normal en giros muy lentos, pero con correa dentada cortada también pasa.');
    if ((typeof st === 'number' && st > 20) || (typeof lt === 'number' && lt > 15)) h.push('El módulo está agregando mucha gasolina para compensar: mezcla pobre. Coincide con filtro tapado, bomba débil o inyectores sucios.');
    $('#obdHint').innerHTML = h.map((x) => `<div class="step">💡 ${x}</div>`).join('');
  }

  async function loop() {
    const n = ++liveN, on = () => live && alive && elm && n === liveN; // un solo ciclo a la vez
    while (on()) {
      let got = false;
      for (const p of ['01', ...LIVE]) {
        if (!on()) break;
        try {
          const v = await elm.pid(p);
          if (!on()) break;
          if (v != null) { last.vals[p] = v; got = true; }
          if (p === '0C') setGauge(el, 'rpm', v);
          if (p === '05') setGauge(el, 'temp', v);
          if (p === '42') setGauge(el, 'volt', v, 1);
        } catch { /* PID no soportado o sin respuesta */ }
      }
      if (!on()) return;
      renderTable();
      if (!got) await new Promise((r) => setTimeout(r, 1000));
    }
  }
  function stop() { live = false; const b = $('#obdLive'); if (b) { b.textContent = '▶️ Ver datos en vivo'; b.classList.remove('on'); } }
  $('#obdLive').onclick = () => {
    if (!elm) return;
    if (live) { stop(); return; }
    live = true; $('#obdLive').textContent = '⏸️ Pausar'; $('#obdLive').classList.add('on'); loop();
  };

  function report() {
    const L = [];
    L.push('Informe OBD2 · Fiat Uno Way 2020 1.4 Evo', new Date().toLocaleString('es-BO'));
    if (last.demo) L.push('ATENCIÓN: datos de demostración, no son del auto.');
    if (last.info) L.push(`Adaptador: ${last.info.id} · protocolo ${last.info.proto || 'automático'}`);
    if (last.volt) L.push(`Voltaje en el conector: ${last.volt.toFixed(1)} V`);
    L.push('', 'Códigos de falla:');
    if (!last.codes) L.push('  (no leídos)');
    else if (!last.codes.stored.length && !last.codes.pending.length) L.push('  Ninguno');
    else for (const [k, list] of [['Guardado', last.codes.stored], ['Pendiente', last.codes.pending]]) for (const c of list) L.push(`  ${c} (${k}): ${describeDTC(c).d}`);
    const vals = Object.keys(last.vals);
    if (vals.length) { L.push('', 'Datos en vivo:'); for (const p of ['01', ...LIVE]) if (p in last.vals) L.push(`  ${PIDS[p].n}: ${fmt(p, last.vals[p])}`); }
    const sym = $('#obdSym').value.trim(); if (sym) L.push('', 'Síntomas: ' + sym);
    return L.join('\n');
  }
  $('#obdCopy').onclick = async () => { try { await navigator.clipboard.writeText(report()); $('#obdCopy').textContent = '✅ Copiado'; } catch { alert(report()); } };
  $('#obdSave').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([report()], { type: 'text/plain' })); a.download = 'informe-obd-uno-way.txt'; a.click(); };
  $('#obdLogBtn').onclick = () => { $('#obdLog').hidden = !$('#obdLog').hidden; };

  return () => { alive = false; live = false; tr?.disconnect(); };
}

// Núcleo OBD2 (sin DOM): protocolo ELM327, decodificación de códigos y datos en vivo,
// diccionario de códigos genéricos en español y un adaptador simulado para la demostración.

// ---------- Códigos genéricos (SAE J2012), explicados con palabras propias ----------
// r: true si puede impedir o dificultar el arranque (relevante para "gira y no arranca").
export const DTC = {
  P0016: { d: 'Desfase entre el sensor del cigüeñal y el del árbol de levas', r: true, x: 'Puede indicar correa dentada saltada o cortada, o un sensor fallando. Con el motor que se apagó andando, revisa la correa antes de seguir dando arranque.' },
  P0087: { d: 'Presión de gasolina en el riel demasiado baja', r: true, x: 'Filtro tapado, bomba débil o regulador. Coincide con la gasolina sucia de 2025–2026.' },
  P0100: { d: 'Falla en el circuito del medidor de aire (MAF)', x: 'Este motor usa sobre todo sensor MAP; si aparece, revisa el conector.' },
  P0105: { d: 'Falla en el circuito del sensor de presión del múltiple (MAP)', r: true },
  P0106: { d: 'Sensor MAP fuera de rango o con lectura irregular', x: 'Puede dejar el motor en modo de emergencia, cerca de 1.300–1.400 rpm.' },
  P0107: { d: 'Sensor MAP: señal baja', r: true },
  P0108: { d: 'Sensor MAP: señal alta', r: true },
  P0110: { d: 'Falla en el sensor de temperatura del aire de admisión' },
  P0112: { d: 'Sensor de temperatura del aire: señal baja' },
  P0113: { d: 'Sensor de temperatura del aire: señal alta (posible conector suelto)' },
  P0115: { d: 'Falla en el sensor de temperatura del refrigerante' },
  P0116: { d: 'Sensor de temperatura del refrigerante fuera de rango' },
  P0117: { d: 'Sensor de temperatura del refrigerante: señal baja' },
  P0118: { d: 'Sensor de temperatura del refrigerante: señal alta', x: 'El módulo cree que el motor está muy frío: puede inyectar de más y ahogarlo.' },
  P0120: { d: 'Falla en el sensor de posición de la mariposa' },
  P0121: { d: 'Sensor de posición de la mariposa fuera de rango' },
  P0122: { d: 'Sensor de posición de la mariposa: señal baja' },
  P0123: { d: 'Sensor de posición de la mariposa: señal alta' },
  P0130: { d: 'Falla en el circuito de la sonda lambda (sensor de oxígeno)' },
  P0131: { d: 'Sonda lambda: voltaje bajo' },
  P0132: { d: 'Sonda lambda: voltaje alto' },
  P0133: { d: 'Sonda lambda responde lento' },
  P0134: { d: 'Sonda lambda sin actividad' },
  P0135: { d: 'Falla en el calentador de la sonda lambda', x: 'Revisa el fusible F17 (sonda lambda).' },
  P0136: { d: 'Falla en la sonda lambda posterior (después del catalizador)' },
  P0141: { d: 'Falla en el calentador de la sonda lambda posterior' },
  P0171: { d: 'Mezcla demasiado pobre (falta gasolina o entra aire)', r: true, x: 'Filtro de gasolina tapado, bomba débil, inyectores sucios o una entrada de aire.' },
  P0172: { d: 'Mezcla demasiado rica (sobra gasolina)', x: 'Inyector que gotea, sensor de temperatura o MAP con falla, filtro de aire sucio.' },
  P0201: { d: 'Falla en el circuito del inyector del cilindro 1', r: true, x: 'Revisa el fusible F22 (inyectores y bobina) y el conector del inyector.' },
  P0202: { d: 'Falla en el circuito del inyector del cilindro 2', r: true, x: 'Revisa el fusible F22 y el conector.' },
  P0203: { d: 'Falla en el circuito del inyector del cilindro 3', r: true, x: 'Revisa el fusible F22 y el conector.' },
  P0204: { d: 'Falla en el circuito del inyector del cilindro 4', r: true, x: 'Revisa el fusible F22 y el conector.' },
  P0230: { d: 'Falla en el circuito de la bomba de gasolina', r: true, x: 'Fusible F21, relé, conector o la bomba. También el interruptor de corte de gasolina si tu versión lo tiene.' },
  P0231: { d: 'Circuito de la bomba de gasolina: señal baja', r: true, x: 'Fusible F21, relé o bomba.' },
  P0232: { d: 'Circuito de la bomba de gasolina: señal alta', r: true },
  P0261: { d: 'Inyector del cilindro 1: circuito bajo', r: true },
  P0262: { d: 'Inyector del cilindro 1: circuito alto', r: true },
  P0264: { d: 'Inyector del cilindro 2: circuito bajo', r: true },
  P0265: { d: 'Inyector del cilindro 2: circuito alto', r: true },
  P0267: { d: 'Inyector del cilindro 3: circuito bajo', r: true },
  P0268: { d: 'Inyector del cilindro 3: circuito alto', r: true },
  P0270: { d: 'Inyector del cilindro 4: circuito bajo', r: true },
  P0271: { d: 'Inyector del cilindro 4: circuito alto', r: true },
  P0300: { d: 'Fallas de encendido en varios cilindros', r: true, x: 'Bujías, bobina, inyectores o gasolina de mala calidad.' },
  P0301: { d: 'Falla de encendido en el cilindro 1' },
  P0302: { d: 'Falla de encendido en el cilindro 2' },
  P0303: { d: 'Falla de encendido en el cilindro 3' },
  P0304: { d: 'Falla de encendido en el cilindro 4' },
  P0325: { d: 'Falla en el sensor de detonación (golpeteo)' },
  P0327: { d: 'Sensor de detonación: señal baja' },
  P0328: { d: 'Sensor de detonación: señal alta' },
  P0335: { d: 'Falla en el sensor de posición del cigüeñal (rotación)', r: true, x: 'Sin esta señal el motor no arranca ni da chispa. Es uno de los sospechosos principales si se apagó andando.' },
  P0336: { d: 'Sensor del cigüeñal con señal irregular', r: true, x: 'Sensor sucio o dañado, rueda fónica (60-2) con dientes dañados o cableado.' },
  P0337: { d: 'Sensor del cigüeñal: señal baja', r: true },
  P0338: { d: 'Sensor del cigüeñal: señal alta', r: true },
  P0340: { d: 'Falla en el sensor de posición del árbol de levas', x: 'Revisa el sensor, su conector y el estado de la correa dentada.' },
  P0341: { d: 'Sensor del árbol de levas con señal irregular', r: true, x: 'Puede indicar correa dentada saltada.' },
  P0351: { d: 'Falla en el circuito primario de la bobina A (cilindros 1 y 4)', r: true, x: 'Fusible F22 y la bobina.' },
  P0352: { d: 'Falla en el circuito primario de la bobina B (cilindros 2 y 3)', r: true, x: 'Fusible F22 y la bobina.' },
  P0420: { d: 'Catalizador con eficiencia baja' },
  P0443: { d: 'Falla en el circuito de la válvula del cánister', x: 'Revisa el fusible F11.' },
  P0480: { d: 'Falla en el circuito del electroventilador 1', x: 'Revisa el fusible F06.' },
  P0481: { d: 'Falla en el circuito del electroventilador 2', x: 'Revisa el fusible F07.' },
  P0500: { d: 'Falla en el sensor de velocidad del vehículo' },
  P0505: { d: 'Falla en el control de ralentí' },
  P0506: { d: 'Ralentí más bajo de lo esperado' },
  P0507: { d: 'Ralentí más alto de lo esperado', x: 'Entrada de aire o cuerpo de mariposa sucio.' },
  P0510: { d: 'Falla en el interruptor de mariposa cerrada' },
  P0513: { d: 'Llave del inmovilizador no válida', r: true, x: 'El auto no reconoce el chip de la llave. Prueba con la otra llave.' },
  P0560: { d: 'Voltaje del sistema fuera de rango' },
  P0562: { d: 'Voltaje del sistema bajo', r: true, x: 'Batería débil, bornes sucios o alternador que no carga.' },
  P0563: { d: 'Voltaje del sistema alto', x: 'Regulador del alternador.' },
  P0600: { d: 'Falla de comunicación interna del módulo' },
  P0601: { d: 'Error de memoria del módulo del motor', r: true },
  P0602: { d: 'Módulo del motor sin programar correctamente', r: true },
  P0603: { d: 'Error de memoria de mantenimiento del módulo', x: 'Suele aparecer después de desconectar la batería.' },
  P0604: { d: 'Error de memoria RAM del módulo', r: true },
  P0605: { d: 'Error de memoria ROM del módulo', r: true },
  P0606: { d: 'Falla del procesador del módulo del motor', r: true },
  P0627: { d: 'Falla en el circuito de control de la bomba de gasolina', r: true, x: 'Relé, fusible F21 o cableado.' },
  P0628: { d: 'Control de la bomba de gasolina: señal baja', r: true },
  P0629: { d: 'Control de la bomba de gasolina: señal alta', r: true },
  P0638: { d: 'Motor de la mariposa electrónica fuera de rango', x: 'Engranajes plásticos del cuerpo de mariposa (falla conocida del Fire).' },
  P0641: { d: 'Alimentación de 5 V de sensores (A) fuera de rango', r: true },
  P0651: { d: 'Alimentación de 5 V de sensores (B) fuera de rango', r: true },
  P0685: { d: 'Falla en el relé principal del módulo', r: true, x: 'Revisa F18 (alimentación del módulo).' },
  P1000: { d: 'Monitores de autodiagnóstico incompletos', x: 'Normal después de borrar códigos o desconectar la batería.' },
  P2100: { d: 'Falla en el circuito del motor de la mariposa' },
  P2101: { d: 'Motor de la mariposa con funcionamiento irregular' },
  P2106: { d: 'Acelerador electrónico en modo de emergencia', x: 'La potencia queda limitada.' },
  P2110: { d: 'Mariposa forzada a posición de emergencia' },
  P2112: { d: 'Mariposa trabada cerrada', r: true },
  P2119: { d: 'Cuerpo de mariposa con rango incorrecto' },
  P2122: { d: 'Pedal del acelerador (sensor D): señal baja', x: 'Potenciómetro del pedal gastado (falla conocida del Fire).' },
  P2123: { d: 'Pedal del acelerador (sensor D): señal alta' },
  P2127: { d: 'Pedal del acelerador (sensor E): señal baja' },
  P2128: { d: 'Pedal del acelerador (sensor E): señal alta' },
  P2135: { d: 'Sensores de la mariposa no coinciden entre sí' },
  P2138: { d: 'Sensores del pedal del acelerador no coinciden entre sí' },
  U0001: { d: 'Falla en la red de comunicación de alta velocidad (CAN)' },
  U0100: { d: 'Sin comunicación con el módulo del motor', r: true },
  U0121: { d: 'Sin comunicación con el módulo del ABS' },
  U0155: { d: 'Sin comunicación con el tablero de instrumentos' },
};

export function describeDTC(code) {
  const e = DTC[code];
  if (e) return { code, ...e, known: true };
  const kind = { P: 'motor o caja', C: 'chasis (frenos, suspensión)', B: 'carrocería (airbag, confort)', U: 'red de comunicación entre módulos' }[code[0]];
  const own = code[1] !== '0' && !(code[0] === 'P' && code[1] === '2') && !(code[0] === 'P' && code[1] === '3' && code[2] >= '4');
  return { code, known: false, d: `Código de ${kind}${own ? ', propio del fabricante' : ''}`, x: own ? 'Los códigos propios de Fiat no están en la lista genérica: búscalo con el número exacto o pídeselo al taller con su escáner.' : 'No está en la lista de la app: búscalo con el número exacto.' };
}

// ---------- Decodificación ----------
export function decodeDTCBytes(a, b) {
  const L = 'PCBU'[a >> 6];
  return L + ((a >> 4) & 3).toString(16) + (a & 15).toString(16).toUpperCase() + b.toString(16).padStart(2, '0').toUpperCase();
}

// Limpia la respuesta del ELM: quita eco, prompts y avisos, deja líneas hexadecimales.
export function cleanLines(raw) {
  return raw.replace(/>/g, '').split(/[\r\n]+/).map((l) => l.trim()).filter((l) => l && !/^(SEARCHING|BUS INIT|OK)/i.test(l));
}

export function hexBytes(line) {
  const h = line.replace(/\s+/g, '');
  if (!/^[0-9A-Fa-f]+$/.test(h) || h.length % 2) return null;
  return h.match(/../g).map((x) => parseInt(x, 16));
}

// Respuesta a modo 03/07/0A → lista de códigos. Soporta varias ECU y formato CAN con byte de cantidad.
export function parseDTCResponse(raw, mode = 0x43) {
  const lines = cleanLines(raw);
  if (lines.some((l) => /NO DATA/i.test(l))) return [];
  const out = new Set();
  // CAN con varias tramas: "0: 43 ...", "1: ...". Se unen en orden antes de leer.
  const frames = lines.filter((l) => /^[0-9A-F]:/i.test(l));
  let multi = null;
  if (frames.length) {
    const joined = frames.sort((a, b) => parseInt(a, 16) - parseInt(b, 16)).map((l) => l.slice(2).trim()).join(' ');
    multi = joined;
    lines.splice(0, lines.length, ...lines.filter((l) => !/^[0-9A-F]:/i.test(l) && !/^[0-9A-F]{3}$/i.test(l)), joined);
  }
  for (const l of lines) {
    let bytes = hexBytes(l);
    if (!bytes) continue;
    const i = bytes.indexOf(mode);
    if (i < 0) continue;
    bytes = bytes.slice(i + 1);
    if (l === multi || bytes.length % 2 === 1) { const n = bytes[0]; bytes = bytes.slice(1, 1 + 2 * n); } // CAN: primer byte = cantidad
    for (let k = 0; k + 1 < bytes.length; k += 2) {
      if (bytes[k] === 0 && bytes[k + 1] === 0) continue;
      out.add(decodeDTCBytes(bytes[k], bytes[k + 1]));
    }
  }
  return [...out];
}

// Distingue "sin códigos" de "no hubo respuesta": un error de comunicación no puede mostrarse como auto sano.
export function readDTCs(raw, mode, carOk = true) {
  const lines = cleanLines(raw);
  if (lines.some((l) => /NO DATA/i.test(l))) { if (carOk) return []; throw new Error('el auto no contesta. Revisa que la llave esté en MAR'); }
  if (!lines.some((l) => (hexBytes(l.replace(/^[0-9A-F]:/i, '')) || []).includes(mode))) throw new Error(`respuesta no válida (${lines.join(' ') || 'vacía'}). Revisa que la llave esté en MAR y vuelve a intentar`);
  return parseDTCResponse(raw, mode);
}

// ---------- Datos en vivo (modo 01) ----------
export const PIDS = {
  '01': { n: 'Estado de la luz de falla', parse: ([a]) => ({ v: a & 0x80 ? 'Encendida' : 'Apagada', extra: `${a & 0x7f} código(s) guardado(s)` }) },
  '04': { n: 'Carga del motor', u: '%', parse: ([a]) => a * 100 / 255 },
  '05': { n: 'Temperatura del refrigerante', u: '°C', parse: ([a]) => a - 40, warn: (v) => v > 105 },
  '06': { n: 'Corrección de gasolina corta', u: '%', parse: ([a]) => (a - 128) * 100 / 128, warn: (v) => Math.abs(v) > 20 },
  '07': { n: 'Corrección de gasolina larga', u: '%', parse: ([a]) => (a - 128) * 100 / 128, warn: (v) => Math.abs(v) > 15 },
  '0B': { n: 'Presión del múltiple (MAP)', u: 'kPa', parse: ([a]) => a },
  '0C': { n: 'Revoluciones', u: 'rpm', parse: ([a, b]) => (a * 256 + b) / 4 },
  '0D': { n: 'Velocidad', u: 'km/h', parse: ([a]) => a },
  '0E': { n: 'Avance de encendido', u: '°', parse: ([a]) => a / 2 - 64 },
  '0F': { n: 'Temperatura del aire de admisión', u: '°C', parse: ([a]) => a - 40 },
  '11': { n: 'Posición de la mariposa', u: '%', parse: ([a]) => a * 100 / 255 },
  '42': { n: 'Voltaje en el módulo', u: 'V', parse: ([a, b]) => (a * 256 + b) / 1000, warn: (v) => v < 11.8 || v > 15 },
};

export function parsePID(raw, pid) {
  for (const l of cleanLines(raw)) {
    const bytes = hexBytes(l);
    if (!bytes) continue;
    const i = bytes.findIndex((b, k) => b === 0x41 && bytes[k + 1] === parseInt(pid, 16));
    if (i >= 0) {
      const v = PIDS[pid].parse(bytes.slice(i + 2));
      return v;
    }
  }
  return null;
}

// ---------- Sesión con el adaptador ----------
// transport: { write(text), onData(cb) }. Envía un comando y espera el prompt ">".
export class ELM {
  constructor(transport, log = () => {}) {
    this.t = transport; this.buf = ''; this.wait = null; this.log = log; this.queue = Promise.resolve(); this.carOk = true;
    transport.onData((s) => {
      this.buf += s;
      if (this.buf.includes('>') && this.wait) { const r = this.buf; this.buf = ''; const w = this.wait; this.wait = null; w(r); }
    });
  }
  send(cmd, timeout = 4000) {
    const run = () => new Promise((resolve, reject) => {
      this.buf = '';
      const to = setTimeout(() => { this.wait = null; reject(new Error(`Sin respuesta a ${cmd}`)); }, timeout);
      this.wait = (r) => { clearTimeout(to); this.log(`> ${cmd}\n${r.trim()}`); resolve(r); };
      Promise.resolve().then(() => this.t.write(cmd + '\r')).catch((e) => { clearTimeout(to); this.wait = null; reject(e); });
    });
    this.queue = this.queue.then(run, run);
    return this.queue;
  }
  async init() {
    const id = await this.send('ATZ', 6000);
    for (const c of ['ATE0', 'ATL0', 'ATS1', 'ATH0', 'ATSP0']) await this.send(c);
    const probe = await this.send('0100', 12000);
    const ok = !/UNABLE|ERROR|NO DATA|STOPPED/i.test(probe);
    this.carOk = ok;
    let proto = '';
    try { proto = cleanLines(await this.send('ATDPN')).pop() || ''; } catch { /* algunos clones no lo soportan */ }
    return { id: cleanLines(id).pop() || 'ELM327', ok, proto };
  }
  async voltage() { const r = await this.send('ATRV'); const m = r.match(/(\d+(\.\d+)?)\s*V/i); return m ? parseFloat(m[1]) : null; }
  async dtcs() {
    const stored = readDTCs(await this.send('03', 8000), 0x43, this.carOk);
    let pending = [], pendingOk = true;
    try { pending = readDTCs(await this.send('07', 8000), 0x47, this.carOk); } catch { pendingOk = false; } // algunos módulos no dan pendientes
    return { stored, pending: pending.filter((c) => !stored.includes(c)), pendingOk };
  }
  async clear() { const r = await this.send('04', 8000); return /44/.test(r.replace(/\s/g, '')); }
  async pid(p) { return parsePID(await this.send('01' + p, 3000), p); }
}

// ---------- Adaptador simulado (modo demostración) ----------
export function mockTransport({ codes = ['P0230', 'P0171'], pending = ['P0300'], scenario = 'arranque' } = {}) {
  let cb = () => {}, t0 = Date.now(), cleared = false;
  const enc = (code) => {
    const L = 'PCBU'.indexOf(code[0]);
    const a = (L << 6) | (parseInt(code[1], 16) << 4) | parseInt(code[2], 16);
    return [a, parseInt(code.slice(3), 16)];
  };
  const hx = (arr) => arr.map((b) => b.toString(16).padStart(2, '0').toUpperCase()).join(' ');
  const reply = (cmd) => {
    const c = cmd.trim().toUpperCase();
    const s = (Date.now() - t0) / 1000;
    if (c === 'ATZ') return 'ELM327 v2.1 (simulado)';
    if (c.startsWith('AT') && c !== 'ATRV' && c !== 'ATDPN') return 'OK';
    if (c === 'ATDPN') return 'A6';
    if (c === 'ATRV') return (scenario === 'arranque' ? (Math.sin(s * 3) > 0 ? 9.8 : 10.4) : 12.4).toFixed(1) + 'V';
    if (c === '0100') return 'SEARCHING...\n41 00 BE 3E B8 11';
    if (c === '03') { const list = cleared ? [] : codes; return list.length ? hx([0x43, list.length, ...list.flatMap(enc)]) : '43 00'; }
    if (c === '07') { const list = cleared ? [] : pending; return list.length ? hx([0x47, list.length, ...list.flatMap(enc)]) : '47 00'; }
    if (c === '04') { cleared = true; return '44'; }
    if (c.startsWith('01')) {
      const p = c.slice(2);
      const rpm = scenario === 'arranque' ? 230 + 30 * Math.sin(s * 5) : 815 + 25 * Math.sin(s * 2);
      const vals = {
        '01': [cleared ? 0x00 : 0x80 | codes.length, 0x07, 0xE5, 0x00],
        '04': [scenario === 'arranque' ? 90 : 55], '05': [40 + 32], '06': [128 + 30], '07': [128 + 22],
        '0B': [scenario === 'arranque' ? 92 : 38], '0C': [Math.floor(rpm * 4) >> 8, Math.floor(rpm * 4) & 255], '0D': [0],
        '0E': [Math.round((10 + 64) * 2)], '0F': [40 + 24], '11': [Math.round(3.5 * 2.55)], '42': [scenario === 'arranque' ? 0x26 : 0x30, 0x48],
      }[p];
      return vals ? hx([0x41, parseInt(p, 16), ...vals]) : 'NO DATA';
    }
    return '?';
  };
  return {
    name: 'Adaptador simulado',
    write(text) { const r = reply(text.replace('\r', '')); setTimeout(() => cb(r + '\r\r>'), 40 + Math.random() * 60); },
    onData(fn) { cb = fn; },
    disconnect() {},
  };
}

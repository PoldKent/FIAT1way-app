// Procesamiento de audio sin DOM (se puede probar en Node).
// Motor de 4 cilindros y 4 tiempos: hay 2 explosiones (o compresiones) por vuelta,
// así que la frecuencia de pulsos f (Hz) equivale a rpm = f * 30.

export function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let j = 0; j < len / 2; j++) {
        const a = i + j, b = a + len / 2;
        const tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
        const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr;
      }
    }
  }
}

// Envolvente RMS con ventanas de `win` segundos.
export function envelope(x, sr, win) {
  const n = Math.max(1, Math.round(sr * win));
  const out = new Float32Array(Math.floor(x.length / n));
  for (let k = 0; k < out.length; k++) {
    let s = 0; for (let i = k * n; i < (k + 1) * n; i++) s += x[i] * x[i];
    out[k] = Math.sqrt(s / n);
  }
  return out;
}

// Busca la periodicidad más fuerte de la envolvente entre fMin y fMax (Hz).
export function periodicity(env, envRate, fMin, fMax) {
  const m = env.reduce((a, b) => a + b, 0) / env.length;
  const e = env.map((v) => v - m);
  let e0 = 0; for (const v of e) e0 += v * v;
  if (e0 < 1e-12) return { f: 0, conf: 0 };
  const lagMin = Math.max(1, Math.floor(envRate / fMax)), lagMax = Math.min(e.length - 2, Math.ceil(envRate / fMin));
  const ac = [];
  for (let lag = lagMin; lag <= lagMax; lag++) {
    let s = 0; for (let i = 0; i + lag < e.length; i++) s += e[i] * e[i + lag];
    ac.push([lag, s / e0]);
  }
  // primer máximo local fuerte (evita elegir múltiplos del período)
  let best = null;
  const top = Math.max(...ac.map((a) => a[1]));
  for (let i = 1; i < ac.length - 1; i++) {
    if (ac[i][1] > ac[i - 1][1] && ac[i][1] >= ac[i + 1][1] && ac[i][1] > 0.8 * top) { best = ac[i]; break; }
  }
  if (!best) best = ac.reduce((a, b) => (b[1] > a[1] ? b : a), ac[0]);
  // interpolación parabólica
  const i = ac.indexOf(best);
  let lag = best[0];
  if (i > 0 && i < ac.length - 1) {
    const y0 = ac[i - 1][1], y1 = ac[i][1], y2 = ac[i + 1][1];
    const d = (y0 - 2 * y1 + y2); if (d) lag += 0.5 * (y0 - y2) / d;
  }
  return { f: envRate / lag, conf: Math.max(0, Math.min(1, best[1])) };
}

// Autocorrelación normalizada de la envolvente a la frecuencia f.
export function acAt(env, envRate, f) {
  const m = env.reduce((a, b) => a + b, 0) / env.length;
  let e0 = 0; for (const v of env) e0 += (v - m) ** 2;
  if (!e0 || !f) return 0;
  const lag = Math.round(envRate / f); let s = 0;
  for (let i = 0; i + lag < env.length; i++) s += (env[i] - m) * (env[i + lag] - m);
  return s / e0;
}

function bandPassEnv(x, sr, lo, hi, win) {
  // filtro simple de 1 polo (pasa altos + pasa bajos)
  const a1 = Math.exp(-2 * Math.PI * lo / sr), a2 = Math.exp(-2 * Math.PI * hi / sr);
  const y = new Float32Array(x.length);
  let hp = 0, px = 0, lp = 0;
  for (let i = 0; i < x.length; i++) {
    hp = a1 * (hp + x[i] - px); px = x[i];
    lp = (1 - a2) * hp + a2 * lp; y[i] = lp;
  }
  return envelope(y, sr, win);
}

export function spectrum(x, sr, start = 0, size = 4096) {
  const re = new Float32Array(size), im = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    const w = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (size - 1));
    re[i] = (x[start + i] || 0) * w;
  }
  fft(re, im);
  const mag = new Float32Array(size / 2);
  for (let i = 0; i < size / 2; i++) mag[i] = Math.hypot(re[i], im[i]);
  return { mag, binHz: sr / size };
}

export function bandEnergies(x, sr) {
  const size = 4096, bands = { bajo: [20, 250], medio: [250, 2000], alto: [2000, 8000] };
  const acc = { bajo: 0, medio: 0, alto: 0 };
  let frames = 0;
  for (let s = 0; s + size <= x.length; s += size) {
    const { mag, binHz } = spectrum(x, sr, s, size);
    for (const [k, [lo, hi]] of Object.entries(bands)) {
      for (let i = Math.floor(lo / binHz); i < Math.min(mag.length, hi / binHz); i++) acc[k] += mag[i] * mag[i];
    }
    frames++;
  }
  const tot = acc.bajo + acc.medio + acc.alto || 1;
  return { bajo: acc.bajo / tot, medio: acc.medio / tot, alto: acc.alto / tot, frames };
}

export function dominantFreq(x, sr) {
  const size = 8192;
  const { mag, binHz } = spectrum(x, sr, Math.max(0, Math.floor(x.length / 2 - size / 2)), size);
  let bi = 1; for (let i = Math.ceil(30 / binHz); i < Math.min(mag.length, 8000 / binHz); i++) if (mag[i] > mag[bi]) bi = i;
  return bi * binHz;
}

const mean = (a) => a.reduce((s, v) => s + v, 0) / (a.length || 1);
const std = (a) => { const m = mean(a); return Math.sqrt(mean(a.map((v) => (v - m) ** 2))); };

function peaks(env, rate, minGapS) {
  const thr = mean(env) + 0.5 * std(env);
  const out = []; const gap = Math.max(1, Math.round(minGapS * rate));
  for (let i = 1; i < env.length - 1; i++) {
    if (env[i] > thr && env[i] >= env[i - 1] && env[i] > env[i + 1]) {
      if (out.length && i - out[out.length - 1] < gap) { if (env[i] > env[out[out.length - 1]]) out[out.length - 1] = i; }
      else out.push(i);
    }
  }
  return out;
}

// ---- Análisis por modo ----

export function analyzeIdle(x, sr) {
  const rate = 1000;
  const env = bandPassEnv(x, sr, 20, 400, 1 / rate);
  const p = periodicity(env, rate, 10, 120); // 300–3600 rpm
  const rpm = Math.round(p.f * 30);
  const pk = peaks(env, rate, 0.6 / p.f || 0.01);
  const amps = pk.map((i) => env[i]);
  const cv = amps.length > 6 ? std(amps) / mean(amps) : 0;
  // con un cilindro fallando, el patrón se repite cada 2 vueltas (4 explosiones)
  const cycle = p.f ? acAt(env, rate, p.f / 4) - acAt(env, rate, p.f) : 0;
  const notes = [];
  if (p.conf < 0.25) notes.push(['warn', 'El ritmo del motor no se distingue bien. Acerca el celular al motor, lejos del ventilador, y graba 8 a 10 segundos.']);
  else {
    if (rpm < 600) notes.push(['warn', `Ralentí bajo (~${rpm} rpm). Compáralo con el cuentavueltas.`]);
    else if (rpm > 1200) notes.push(['warn', `Ralentí alto (~${rpm} rpm). Si el motor está caliente, puede ser una entrada de aire o el modo de emergencia (cerca de 1.300–1.400 rpm, sensor MAP).`]);
    else notes.push(['ok', `Ralentí estimado ~${rpm} rpm (el manual indica 815 ± 50 rpm).`]);
    if (cycle > 0.15 || cv > 0.45) notes.push(['bad', 'Golpes de explosión muy desparejos: posible falla de un cilindro (bujía, bobina, inyector). Si la luz de falla parpadea, maneja suave.']);
    else if (cv > 0.3) notes.push(['warn', 'Algo de irregularidad entre explosiones. Graba de nuevo con el motor caliente para comparar.']);
    else notes.push(['ok', 'Explosiones bastante parejas.']);
  }
  return { rpm, conf: p.conf, cv, cycle, notes };
}

export function analyzeCrank(x, sr) {
  const rate = 200;
  const env = bandPassEnv(x, sr, 30, 600, 1 / rate);
  const loud = Array.from(env).filter((v) => v > mean(env) * 0.5);
  const p = periodicity(env, rate, 2, 20); // 60–600 rpm
  const rpm = Math.round(p.f * 30);
  const pk = peaks(env, rate, 0.6 / (p.f || 5));
  const amps = pk.map((i) => env[i]);
  const cv = amps.length > 4 ? std(amps) / mean(amps) : 0;
  // ¿arrancó? sube mucho la frecuencia en la parte final
  const tail = x.subarray(Math.floor(x.length * 0.7));
  const tailIdle = analyzeIdle(tail, sr);
  const notes = [];
  if (!loud.length || p.conf < 0.2) {
    notes.push(['warn', 'No se distingue el ritmo del arranque. Graba desde cerca del capó, empieza a grabar y luego da arranque 4 a 5 segundos.']);
  } else {
    if (rpm < 150) notes.push(['bad', `Arranque lento (~${rpm} rpm). Probable batería baja, bornes sucios o motor de arranque.`]);
    else if (rpm > 380 && cv < 0.15) notes.push(['bad', `Arranque rápido y muy parejo (~${rpm} rpm), como si no hubiera compresión. Una correa dentada cortada puede sonar así. Que el taller lo verifique antes de seguir dando arranque, y no lo remolques en cambio para hacerlo arrancar.`]);
    else notes.push(['ok', `Velocidad de arranque normal (~${rpm} rpm). El problema probablemente no es la batería: revisa gasolina y chispa.`]);
    if (cv > 0.4 && rpm >= 150 && rpm <= 380) notes.push(['warn', 'Compresiones desparejas: un cilindro podría tener poca compresión (válvula trabada o mal sellada).']);
  }
  const rms = (a) => Math.sqrt(mean(Array.from(a, (v) => v * v)));
  if (tailIdle.conf > 0.5 && tailIdle.rpm > 600 && tailIdle.rpm < 1600 && tailIdle.rpm > rpm * 2.5 && rms(tail) > 0.3 * rms(x)) notes.push(['ok', `Al final parece que el motor arrancó (~${tailIdle.rpm} rpm).`]);
  return { rpm, conf: p.conf, cv, notes };
}

export function analyzePump(x, sr) {
  const size = 2048, hop = 1024, frameS = hop / sr;
  const flags = [];
  const energies = [];
  for (let s = 0; s + size <= x.length; s += hop) {
    const { mag, binHz } = spectrum(x, sr, s, size);
    let tot = 0, pk = 0;
    for (let i = Math.floor(80 / binHz); i < 3000 / binHz; i++) { tot += mag[i]; if (mag[i] > pk) pk = mag[i]; }
    const n = (3000 - 80) / binHz;
    energies.push(tot / n);
    flags.push(pk / (tot / n + 1e-9));
  }
  const bg = [...energies].sort((a, b) => a - b)[Math.floor(energies.length * 0.2)] || 0;
  let run = 0, best = 0, bestEnd = 0;
  for (let i = 0; i < flags.length; i++) {
    const on = flags[i] > 8 && energies[i] > bg * 2;
    run = on ? run + 1 : 0;
    if (run > best) { best = run; bestEnd = i; }
  }
  const dur = best * frameS;
  const notes = [];
  if (dur >= 0.8) notes.push(['ok', `Se detectó un zumbido continuo de unos ${dur.toFixed(1)} s. Eso suele ser la bomba cebando al dar contacto: recibe corriente.`, ]);
  else notes.push(['warn', 'No se detectó un zumbido claro. Graba con el celular dentro del auto, cerca del asiento trasero, todo en silencio, y da contacto sin arrancar.']);
  notes.push(['', 'Ojo: que la bomba suene no garantiza que dé presión. Si suena pero el motor no arranca, hay que medir la presión en el riel.']);
  return { dur, notes, endS: bestEnd * frameS };
}

export function analyzeNoise(x, sr, rpmTablero) {
  const b = bandEnergies(x, sr);
  const rate = 1000;
  const est = analyzeIdle(x, sr);
  // un golpe fuerte por vuelta tapa las explosiones y el audio parece ir a la mitad: ningún motor sano gira a menos de 600 rpm
  const estRpm = est.rpm < 600 ? est.rpm * 2 : est.rpm;
  const rpm = rpmTablero > 0 ? rpmTablero : (est.conf > 0.3 ? estRpm : 0);
  const envHi = bandPassEnv(x, sr, 1500, 6000, 1 / rate);
  const envLo = bandPassEnv(x, sr, 20, 200, 1 / rate);
  // chirrido: tono agudo y estable
  let tonal = 0, tonalHz = 0, fr = 0;
  for (let s0 = 0; s0 + 2048 <= x.length; s0 += 2048) {
    const { mag, binHz } = spectrum(x, sr, s0, 2048);
    const lo = Math.floor(1500 / binHz), hi = Math.floor(8000 / binHz);
    const band = Array.from(mag.subarray(lo, hi)); const sorted = [...band].sort((a, c) => a - c);
    const med = sorted[Math.floor(sorted.length / 2)] + 1e-9; const pk = Math.max(...band);
    tonal += pk / med; tonalHz += (lo + band.indexOf(pk)) * binHz; fr++;
  }
  tonal /= fr || 1; tonalHz /= fr || 1;
  const notes = [];
  let chirp = false;
  if (tonal > 10 && b.alto > 0.15) { chirp = true; notes.push(['warn', `Tono agudo continuo (~${Math.round(tonalHz)} Hz). Un chirrido que cambia con la aceleración suele ser la correa de accesorios patinando o un rodamiento (tensor, alternador, bomba de agua).`]); }
  let found = false;
  if (rpm) {
    const fire = rpm / 30, crank = rpm / 60, cam = rpm / 120;
    const hiCam = acAt(envHi, rate, cam) - acAt(envHi, rate, fire);
    const hiCrank = acAt(envHi, rate, crank) - acAt(envHi, rate, fire);
    const loCrank = acAt(envLo, rate, crank) - acAt(envLo, rate, fire);
    if (hiCam > 0.12 && hiCam >= hiCrank - 0.02) { found = true; notes.push(['warn', `Tic agudo cada 2 vueltas del motor (~${cam.toFixed(1)} por segundo a ${rpm} rpm): típico de válvulas sin holgura correcta o levas. Pide revisar la regulación de válvulas.`]); }
    else if (loCrank > 0.12) { found = true; notes.push(['bad', `Golpe grave una vez por vuelta (~${crank.toFixed(1)} por segundo a ${rpm} rpm). Si es profundo y aumenta al acelerar, puede ser un golpe de biela: no exijas el motor y consulta ya.`]); }
    else if (hiCrank > 0.12) { found = true; notes.push(['warn', `Ruido metálico una vez por vuelta (~${crank.toFixed(1)} por segundo): algo que gira con el motor, como una polea, el tensor o el volante.`]); }
    if (!rpmTablero) notes.push(['', `Usé ~${rpm} rpm estimadas del propio audio. Si escribes las rpm del cuentavueltas, la comparación es más confiable.`]);
  } else {
    const envCrest = Math.max(...envHi) / (mean(Array.from(envHi)) + 1e-9);
    const p = periodicity(envHi, rate, 1.5, 40);
    if (envCrest > 3.3 && p.conf > 0.3) { found = true; notes.push(['warn', `Golpes o tics repetidos (~${p.f.toFixed(1)} por segundo). Escribe las rpm del cuentavueltas para saber si vienen del motor.`]); }
  }
  if (!found && !chirp) notes.unshift(['ok', 'No se ve un patrón claro de golpe, tic o chirrido. Graba más cerca de donde sale el ruido, 8 a 10 segundos.']);
  return { b, rpm, tonal, tonalHz, notes };
}

// ---- Sonidos de ejemplo sintetizados (no son grabaciones reales) ----
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1; }

export function synth(kind, sr = 22050) {
  const r = rng(7);
  const dur = kind === 'bomba' ? 4 : 5;
  const N = Math.floor(dur * sr), x = new Float32Array(N);
  const pulseTrain = (t0, t1, rateFn, amp, skip = () => false, tone = 90) => {
    let t = t0, k = 0;
    while (t < t1) {
      if (!skip(k)) {
        const a = typeof amp === 'function' ? amp(k, t) : amp;
        const i0 = Math.floor(t * sr);
        for (let i = 0; i < 0.05 * sr && i0 + i < N; i++) {
          const tt = i / sr; const e = Math.exp(-tt * 60);
          x[i0 + i] += a * e * (0.6 * Math.sin(2 * Math.PI * tone * tt) + 0.4 * r());
        }
      }
      t += 1 / rateFn(t); k++;
    }
  };
  const clicks = (rate, amp, f = 4000) => {
    for (let t = 0.03; t < dur; t += 1 / rate) {
      const i0 = Math.floor(t * sr);
      for (let i = 0; i < 0.006 * sr && i0 + i < N; i++) x[i0 + i] += amp * Math.exp(-i / sr * 900) * Math.sin(2 * Math.PI * f * i / sr);
    }
  };
  const idle = (rpm, skipEvery = 0) => pulseTrain(0, dur, () => rpm / 30, 0.5, (k) => skipEvery && k % skipEvery === 0);
  switch (kind) {
    case 'ralenti': idle(850); break;
    case 'falla': idle(850, 4); break;
    case 'valvulas': idle(850); clicks(850 / 120, 0.35); break;
    case 'biela': idle(850); pulseTrain(0, dur, () => 850 / 60, 0.9, () => false, 55); break;
    case 'correa': idle(850); for (let i = 0; i < N; i++) { const t = i / sr; x[i] += 0.18 * Math.sin(2 * Math.PI * (3200 * t + 20 * Math.sin(2 * Math.PI * 3 * t))) * (0.6 + 0.4 * Math.sin(2 * Math.PI * 0.7 * t)); } break;
    case 'bomba': for (let i = 0; i < N; i++) { const t = i / sr; const on = t > 0.8 && t < 3.0 ? 1 : 0; x[i] += on * (0.12 * Math.sin(2 * Math.PI * 310 * t) + 0.06 * Math.sin(2 * Math.PI * 620 * t) + 0.03 * r()) + 0.004 * r(); } break;
    case 'arranque': for (let i = 0; i < N; i++) x[i] += 0.05 * Math.sin(2 * Math.PI * 180 * i / sr) * (i / sr < 4.5 ? 1 : 0); pulseTrain(0.1, 4.5, () => 250 / 30, 0.6); break;
    case 'arranqueLento': for (let i = 0; i < N; i++) x[i] += 0.04 * Math.sin(2 * Math.PI * 120 * i / sr) * (i / sr < 4.5 ? 1 : 0); pulseTrain(0.1, 4.5, (t) => (130 - 10 * t) / 30, 0.6); break;
    case 'sinCompresion': for (let i = 0; i < N; i++) x[i] += 0.06 * Math.sin(2 * Math.PI * 220 * i / sr) * (i / sr < 4.5 ? 1 : 0); pulseTrain(0.1, 4.5, () => 420 / 30, 0.15); break;
  }
  let m = 0; for (const v of x) m = Math.max(m, Math.abs(v));
  for (let i = 0; i < N; i++) x[i] = x[i] / (m || 1) * 0.8;
  return { x, sr };
}

export const EXAMPLES = [
  ['ralenti', 'Ralentí normal (850 rpm)', 'idle'],
  ['falla', 'Falla de un cilindro', 'idle'],
  ['valvulas', 'Tic de válvulas', 'noise'],
  ['biela', 'Golpe profundo (biela)', 'noise'],
  ['correa', 'Chirrido de correa', 'noise'],
  ['bomba', 'Bomba al dar contacto', 'pump'],
  ['arranque', 'Arranque normal', 'crank'],
  ['arranqueLento', 'Arranque lento (batería)', 'crank'],
  ['sinCompresion', 'Arranque sin compresión', 'crank'],
];

// Análisis del sonido del arranque y de las fugas de aire, sin DOM (se puede probar en Node).
// En un motor de 4 cilindros y 4 tiempos hay 2 compresiones por vuelta: cada una frena un poco
// el motor de arranque y se oye como un golpe. f golpes por segundo equivalen a f × 30 rpm.
// Un cilindro que no comprime deja un golpe débil de cada 4 (se repite cada 2 vueltas).

const RATE = 200; // muestras por segundo de la envolvente
const BANDS = [[100, 400], [400, 1000], [1200, 2500], [2500, 7000]];

const median = (a) => { const s = Array.from(a).sort((p, q) => p - q); return s.length ? s[s.length >> 1] : 0; };

// Filtro pasa banda de 2 etapas (biquad).
function bandpass(x, sr, lo, hi) {
  const f0 = Math.sqrt(lo * hi), w = 2 * Math.PI * f0 / sr, Q = f0 / (hi - lo);
  const al = Math.sin(w) / (2 * Q), a0 = 1 + al, b0 = al / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - al) / a0;
  let y = x;
  for (let s = 0; s < 2; s++) {
    const o = new Float32Array(y.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < y.length; i++) { const v = b0 * (y[i] - x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = y[i]; y2 = y1; y1 = v; o[i] = v; }
    y = o;
  }
  return y;
}

// Envolvente en decibeles, sin la tendencia lenta (para que no importe el volumen).
function logEnv(x, sr, lo, hi) {
  const y = bandpass(x, sr, lo, hi), n = sr / RATE, N = Math.floor(y.length / n), e = new Float32Array(N);
  for (let k = 0; k < N; k++) {
    const a = Math.round(k * n), b = Math.min(y.length, Math.round((k + 1) * n)); let s = 0;
    for (let i = a; i < b; i++) s += y[i] * y[i];
    e[k] = 10 * Math.log10(s / Math.max(1, b - a) + 1e-12);
  }
  const h = RATE, c = new Float64Array(N + 1); for (let i = 0; i < N; i++) c[i + 1] = c[i] + e[i];
  return e.map((v, i) => { const a = Math.max(0, i - h), b = Math.min(N, i + h); return v - (c[b] - c[a]) / (b - a); });
}

// Fuerza de cada ritmo (Hz) en un tramo; cada banda pesa igual y 1 es lo normal del ruido.
const F0 = 0.6; // de 0,6 a unos 20 Hz
function rhythm(envs, a, b, DF = 0.04, from = F0, NF = Math.round(19.4 / DF)) {
  const N = b - a, out = new Float64Array(NF); let nm = 0;
  for (const e of envs) {
    const P = new Float64Array(NF); let m = 0; for (let i = a; i < b; i++) m += e[i]; m /= N;
    for (let k = 0; k < NF; k++) {
      const w = 2 * Math.PI * (from + k * DF) / RATE, c = 2 * Math.cos(w); let s1 = 0, s2 = 0;
      for (let i = 0; i < N; i++) { const v = (e[a + i] - m) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1))) + c * s1 - s2; s2 = s1; s1 = v; }
      P[k] = s1 * s1 + s2 * s2 - c * s1 * s2;
    }
    const md = median(P) + 1e-9; nm += Math.log(md); for (let k = 0; k < NF; k++) out[k] += P[k] / md / envs.length;
  }
  out.df = DF; out.from = from; out.norm = nm / envs.length;
  return out;
}
const at = (S, f, tol = 0.06) => { let m = 0; const DF = S.df, NF = S.length; const a = Math.max(0, Math.floor((f * (1 - tol) - F0) / DF)), b = Math.min(NF - 1, Math.ceil((f * (1 + tol) - F0) / DF)); for (let k = a; k <= b; k++) m = Math.max(m, S[k]); return m; };
function peak(S, lo = 2.4, hi = 16) { let bi = 0, bv = -1; for (let k = 0; k < S.length; k++) { const f = S.from + k * S.df; if (f >= lo && f <= hi && S[k] > bv) { bv = S[k]; bi = k; } } return { f: S.from + bi * S.df, v: bv }; }


// Busca el tramo donde se oye el arranque: el mismo ritmo, claro y seguido.
// t0 y t1 (segundos) sirven para que la persona elija el tramo a mano.
export function analyzeCranking(x, sr, t0 = null, t1 = null) {
  const total = x.length / sr;
  if (total < 2) return { ok: false, why: 'corto' };
  const envs = BANDS.filter(([, hi]) => hi < sr * 0.45).map(([lo, hi]) => logEnv(x, sr, lo, hi));
  const N = envs[0].length, T = N / RATE;
  let a, b;
  if (t0 !== null && t1 !== null) { a = Math.max(0, t0); b = Math.min(T, t1); if (b - a < 2) return { ok: false, why: 'corto' }; }
  else {
    const W = Math.min(3, T), wins = [];
    for (let t = 0; t + W <= T + 1e-6; t += 0.5) wins.push({ t, ...peak(rhythm(envs, Math.round(t * RATE), Math.min(N, Math.round((t + W) * RATE)), 0.08)) });
    let best = null, cur = null;
    for (const w of wins) {
      if (w.v < CLEAR) { cur = null; continue; }
      if (cur && Math.abs(w.f - cur.f) < 0.1 * cur.f) { cur.w.push(w); cur.f = median(cur.w.map((q) => q.f)); } else cur = { f: w.f, w: [w] };
      if (!best || cur.w.length > best.w.length || (cur.w.length === best.w.length && cur.w[0].v > best.w[0].v)) best = cur;
    }
    if (!best) return { ok: false, why: 'ritmo', total: T };
    const mv = median(best.w.map((w) => w.v)), good = best.w.filter((w) => w.v >= 0.6 * mv);
    a = good[0].t; b = good[good.length - 1].t + W;
  }
  const ia = Math.round(a * RATE), ib = Math.min(N, Math.round(b * RATE));
  const S = rhythm(envs, ia, ib), p = peak(S);
  if (p.v < CLEAR) return { ok: false, why: 'ritmo', total: T, t0: a, t1: b };
  const q1 = at(S, p.f / 4), q2 = at(S, p.f / 2), q3 = at(S, p.f * 0.75);
  const limp = Math.sqrt((q1 + q2 + q3) / p.v);
  if (limp > 1.3) return { ok: false, why: 'ritmo', total: T, t0: a, t1: b }; // otro sonido repetido, no un arranque
  // motor ya encendido: las explosiones van a más de 20 por segundo
  const R = rhythm(envs, ia, ib, 0.04, 20, 600);
  let hp = 0; for (let k = 0; k < R.length; k++) hp = Math.max(hp, R[k] * Math.exp(R.norm - S.norm));
  if (hp > p.v) return { ok: false, why: 'encendido', total: T, t0: a, t1: b };
  // envolvente media suavizada y golpes, para dibujar
  const n = ib - ia, env = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0, c = 0; for (const e of envs) for (let j = -4; j <= 4; j++) { const v = e[ia + i + j]; if (v !== undefined) { s += v; c++; } } env[i] = s / c; }
  const half = Math.max(3, Math.round(0.42 * RATE / p.f)), hits = [];
  for (let i = 2; i < n - 2; i++) { let top = env[i] > 0; for (let j = -half; j <= half && top; j++) if (env[i + j] > env[i]) top = false; if (top) hits.push(i); }
  return { ok: true, total: T, t0: a, t1: b, f: p.f, rpm: Math.round(p.f * 30), v: p.v, limp, alt: q2 > 2 * Math.max(q1, q3), env, rate: RATE, hits,
    long: b - a >= 3.5, kind: limp >= LIMP_BAD ? 'debil' : limp >= (b - a >= 5 ? LIMP_LONG : LIMP_WARN) ? 'duda' : 'parejo' };
}
// Umbrales medidos con un arranque real del Uno grabado desde la cabina (parejo: 0,14 a 0,24)
// y con ese mismo audio bajándole un golpe de cada 4 (a la mitad: 0,26 a 0,39; borrado: 0,56 a 0,73).
const CLEAR = 25, LIMP_LONG = 0.22, LIMP_WARN = 0.28, LIMP_BAD = 0.45;

// Frases del resultado. Nunca dice que las válvulas están sanas: el sonido no alcanza para eso.
export function crankNotes(r) {
  if (!r.ok) {
    if (r.why === 'corto') return [['warn', 'La grabación es muy corta. Hace falta un arranque de al menos 4 segundos.']];
    if (r.why === 'encendido') return [['', 'Suena como un motor ya encendido, no como un arranque. Para eso usa “Motor en ralentí” en la herramienta de sonido.']];
    return [['warn', 'No se oye un ritmo claro de arranque en esta grabación. Puede ser ruido, música, voces o un celular tapado; elige a mano el tramo donde gira el motor.'],
      ['warn', 'Si tú sí oyes que gira, pero como un zumbido liso y liviano, sin “golpes”, puede estar girando sin compresión. Eso pasa con la correa dentada cortada o saltada: no le des más arranque.']];
  }
  const n = [];
  if (r.rpm < 150) n.push(['bad', `Gira lento: unas ${Math.round(r.rpm / 10) * 10} rpm. Suele ser batería baja, bornes sucios o motor de arranque, o algo que frena el motor.`]);
  else if (r.rpm > 330) n.push(['bad', `Gira muy rápido: unas ${Math.round(r.rpm / 10) * 10} rpm. Así suena un motor con poca o ninguna compresión, como con la correa dentada cortada o saltada. No le des más arranque.`]);
  else n.push(['ok', `Gira a unas ${Math.round(r.rpm / 10) * 10} rpm, una velocidad de arranque normal (${r.f.toFixed(1).replace('.', ',')} golpes por segundo).`]);
  if (!r.long && r.kind !== 'debil') n.push(['warn', 'El tramo es corto para comparar los 4 cilindros. Con 5 segundos o más el resultado es más firme.']);
  if (r.kind === 'debil') n.push(['bad', `${r.alt ? 'Un golpe de cada 2' : 'Un golpe de cada 4, más o menos,'} suena más débil. Puede haber ${r.alt ? 'dos cilindros' : 'un cilindro'} con poca compresión: por una válvula doblada o trabada, los aros o la junta. Hay que medirlo.`]);
  else if (r.rpm > 330) { /* la velocidad ya dice que falta compresión */ } else if (r.kind === 'duda' && !r.long) { /* tramo corto: no alcanza para comparar */ } else if (r.kind === 'duda') n.push(['warn', 'Los golpes son algo disparejos. No alcanza para decir que un cilindro está mal, pero sí para pedir que midan la compresión.']);
  else n.push(['', 'Los golpes suenan parejos: no se nota un cilindro muerto. Eso hace menos probable que uno solo tenga una válvula muy doblada.']);
  n.push(['warn', 'Esto no confirma que las válvulas estén sanas. Si la correa saltó, los 4 cilindros pueden quedar flojos por igual y sonar parejos. Lo confirman la correa y el punto revisados, y la prueba de fugas.']);
  return n;
}

// Nivel del soplido de aire (1 a 7 kHz), en decibeles. Se usa la mediana para no contar golpes ni voces cortas.
export function hissLevel(x, sr) {
  const y = bandpass(x, sr, 1000, Math.min(7000, sr * 0.45)), n = Math.round(sr * 0.05), v = [];
  for (let i = 0; i + n <= y.length; i += n) { let s = 0; for (let j = i; j < i + n; j++) s += y[j] * y[j]; v.push(10 * Math.log10(s / n + 1e-12)); }
  return median(v);
}
// amb: silencio con el compresor conectado y sin aire en el cilindro. L: { adm, esc, ace } en dB por cilindro.
export const PLACES = { adm: 'Entrada de aire', esc: 'Caño de escape', ace: 'Tapa de aceite' };
export function leakVerdict(amb, cyls) {
  const out = [], over = (v) => v - amb;
  const med = (k) => { const v = cyls.map((c) => c && c[k]).filter((q) => typeof q === 'number'); return v.length >= 3 ? median(v) : null; };
  cyls.forEach((c, i) => {
    if (!c) return;
    const n = i + 1, miss = Object.keys(PLACES).filter((k) => typeof c[k] !== 'number');
    if (miss.length) { out.push([n, '', `Falta grabar: ${miss.map((k) => PLACES[k].toLowerCase()).join(' y ')}.`]); return; }
    if (Object.keys(PLACES).every((k) => over(c[k]) < 3)) { out.push([n, 'warn', 'No se oye aire en ningún lado. Confirma que el aire estaba puesto y acerca más el celular.']); return; }
    const sus = ['adm', 'esc'].filter((k) => over(c[k]) >= 6 && (c[k] - c.ace >= 3 || (med(k) !== null && c[k] - med(k) >= 6)));
    if (sus.length) out.push([n, 'bad', `Se oye aire por ${sus.map((k) => (k === 'adm' ? 'la entrada de aire (válvula de admisión)' : 'el escape (válvula de escape)')).join(' y por ')}. Esa válvula no cierra bien: doblada, quemada o con carbonilla.`]);
    else if (['adm', 'esc'].some((k) => over(c[k]) >= 6)) out.push([n, 'warn', 'Se oye algo de aire por varios lados a la vez. Repite más cerca y mira el porcentaje del aparato.']);
    else out.push([n, 'ok', over(c.ace) >= 6 ? 'No se oye fuga por las válvulas. Lo que se oye por la tapa de aceite pasa por los aros; un poco es normal.' : 'No se oye fuga por las válvulas con el micrófono.']);
  });
  return out;
}

// Arranques de ejemplo hechos por la app (no son grabaciones). weak: cuánto baja un golpe de cada 4.
export function synthCrank(rpm = 200, { weak = 0, secs = 6, flat = false, sr = 22050 } = {}) {
  let sd = 7; const r = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;
  const N = Math.floor(secs * sr), x = new Float32Array(N); let ph = 0, lp = 0;
  for (let i = 0; i < N; i++) {
    ph += rpm / 30 / sr; const k = Math.floor(ph), u = ph - k;
    const h = flat ? 0.12 : Math.exp(-(((u - 0.4) / 0.2) ** 2)) * (k % 4 === 1 ? 1 - weak : 1);
    lp += 0.25 * (r() - lp);
    x[i] = (0.25 + 0.75 * h) * (0.6 * lp + 0.18 * Math.sin(2 * Math.PI * 340 * i / sr + 2 * Math.sin(2 * Math.PI * ph)) + 0.3 * h * Math.sin(2 * Math.PI * 95 * i / sr)) + 0.01 * r();
  }
  let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); for (let i = 0; i < N; i++) x[i] *= 0.8 / m;
  return { x, sr };
}

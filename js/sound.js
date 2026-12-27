import { analyzeCranking, crankNotes } from './valvulas-dsp.js?v=202612270805';
import { analyzeIdle, analyzePump, analyzeNoise, synth, EXAMPLES } from './sound-dsp.js?v=202612270805';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const MODES = {
  idle: { n: 'Motor en ralentí', secs: 10, how: 'Con el motor encendido y caliente, en neutro, acerca el celular al motor (capó abierto, lejos del ventilador) y graba 10 s.' },
  crank: { n: 'Arranque', secs: 8, how: 'Pon el celular cerca del capó, empieza a grabar y luego da arranque 4 a 5 segundos. Mide a qué velocidad gira y si los golpes son parejos.' },
  pump: { n: 'Bomba al dar contacto', secs: 6, how: 'Motor apagado, todo en silencio. Deja el celular en el asiento trasero, empieza a grabar y da contacto (sin arrancar). La bomba debería zumbar unos segundos.' },
  noise: { n: 'Ruido raro', secs: 10, how: 'Graba cerca de donde sale el ruido. Si puedes, escribe las rpm que marca el cuentavueltas para comparar el ritmo.' },
};

const WORKLET = `class Cap extends AudioWorkletProcessor{process(i){const c=i[0]&&i[0][0];if(c)this.port.postMessage(c.slice(0));return true}}registerProcessor('cap',Cap);`;

function wav(x, sr) {
  const b = new ArrayBuffer(44 + x.length * 2), v = new DataView(b);
  const w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + x.length * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true);
  v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, x.length * 2, true);
  for (let i = 0; i < x.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x[i])) * 0x7fff, true);
  return new Blob([b], { type: 'audio/wav' });
}

export function mount(el) {
  el.innerHTML = `
    <h1>Diagnóstico por sonido</h1>
    <label>¿Qué vas a grabar?</label>
    <select id="mode">${Object.entries(MODES).map(([k, m]) => `<option value="${k}">${m.n}</option>`).join('')}</select>
    <p class="small muted" id="how"></p>
    <div id="crankBox" class="card alert small" hidden><b>⛔ Si se apagó andando y no arranca, no grabes un arranque nuevo.</b> Primero hay que revisar la correa dentada y el punto. <a href="#valvulas">Analiza un video que ya tengas</a>.
      <label class="row" style="color:inherit;flex-wrap:nowrap;align-items:flex-start"><input type="checkbox" id="crankOk"> <span>Mi auto arranca, o el taller ya revisó la correa y el punto.</span></label></div>
    <div id="rpmBox" hidden><label>Rpm del cuentavueltas (opcional)</label><input id="rpm" type="number" inputmode="numeric" placeholder="ej. 850"></div>
    <div class="row" style="margin:.6rem 0">
      <button class="btn primary" id="rec">⏺️ Grabar</button>
      <button class="btn" id="live">👂 Escuchar en vivo</button>
      <span id="recInfo" class="small"></span>
    </div>
    <canvas class="spec" id="spec" width="720" height="220"></canvas>
    <canvas class="wave" id="wave" width="720" height="80"></canvas>
    <div class="row" style="margin-top:.5rem">
      <div class="stat"><small>Nivel</small><span id="lvl" class="big-num">–</span></div>
      <div class="stat"><small>Frecuencia dominante</small><span id="dom" class="big-num">–</span></div>
    </div>
    <div id="result"></div>
    <h2>Sonidos de ejemplo</h2>
    <p class="small muted">Sonidos sintetizados por la app para que reconozcas cada patrón. Son aproximados, no grabaciones de un Uno real.</p>
    <div id="examples"></div>
    <h2>Grabaciones de esta sesión</h2>
    <div id="saved" class="small muted">Todavía no hay grabaciones.</div>
    <div class="disclaimer">El micrófono se usa solo en tu celular; nada se sube. El análisis es orientativo: los ruidos de un motor real se mezclan, y un mecánico con estetoscopio o escáner tiene la última palabra.</div>`;

  const $ = (s) => el.querySelector(s);
  let ctx = null, stream = null, src = null, an = null, node = null, raf = 0, chunks = [], recording = false, recMode = 'idle', timer = 0, startT = 0, opening = null, gone = false;
  const saved = [];

  const setMode = () => {
    const m = $('#mode').value;
    $('#how').textContent = MODES[m].how;
    $('#rpmBox').hidden = m !== 'noise';
    $('#crankBox').hidden = m !== 'crank';
  };
  $('#mode').onchange = setMode; setMode();

  // un solo pedido de permiso a la vez, aunque se toque dos veces
  const open = () => (opening ||= openMic().finally(() => { opening = null; }));
  async function openMic() {
    if (stream) return true;
    let s;
    try {
      s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch (e) {
      if (gone) return false;
      $('#recInfo').innerHTML = `<span class="pill bad">Sin micrófono</span> ${esc(e.name === 'NotAllowedError' ? 'Activa el permiso de micrófono para esta página.' : (e.message || e))}`;
      return false;
    }
    if (gone) { s.getTracks().forEach((t) => t.stop()); return false; } // se salió de la pantalla mientras se pedía el permiso
    stream = s;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    src = ctx.createMediaStreamSource(stream);
    an = ctx.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = 0.2;
    src.connect(an);
    try {
      const url = URL.createObjectURL(new Blob([WORKLET], { type: 'application/javascript' }));
      await ctx.audioWorklet.addModule(url);
      node = new AudioWorkletNode(ctx, 'cap');
      node.port.onmessage = (e) => { if (recording) chunks.push(e.data); };
    } catch {
      if (!ctx) return false;
      node = ctx.createScriptProcessor(4096, 1, 1);
      node.onaudioprocess = (e) => { if (recording) chunks.push(new Float32Array(e.inputBuffer.getChannelData(0))); };
    }
    if (!ctx) return false; // se apagó mientras se preparaba
    const mute = ctx.createGain(); mute.gain.value = 0;
    src.connect(node); node.connect(mute); mute.connect(ctx.destination);
    draw();
    return true;
  }
  function close() {
    cancelAnimationFrame(raf); clearTimeout(timer);
    if (recording) { recording = false; $('#rec').textContent = '⏺️ Grabar'; $('#recInfo').textContent = 'Grabación cancelada.'; }
    if (stream) stream.getTracks().forEach((t) => t.stop());
    if (ctx) ctx.close().catch(() => {});
    stream = ctx = an = null;
    $('#live').textContent = '👂 Escuchar en vivo';
  }

  const sc = $('#spec'), sx = sc.getContext('2d'), wc = $('#wave'), wx = wc.getContext('2d');
  function colorMap(v) { // 0..1 → color
    const h = 240 - v * 240; return `hsl(${h},90%,${15 + v * 50}%)`;
  }
  function draw() {
    raf = requestAnimationFrame(draw);
    if (!an) return;
    const f = new Uint8Array(an.frequencyBinCount); an.getByteFrequencyData(f);
    const t = new Float32Array(an.fftSize); an.getFloatTimeDomainData(t);
    // cascada: desplaza 2 px a la izquierda
    sx.drawImage(sc, -2, 0);
    const maxBin = Math.floor(8000 / (ctx.sampleRate / an.fftSize));
    for (let y = 0; y < sc.height; y++) {
      // escala logarítmica de 30 Hz a 8 kHz
      const hz = 30 * Math.pow(8000 / 30, 1 - y / sc.height);
      const bin = Math.min(maxBin, Math.round(hz / (ctx.sampleRate / an.fftSize)));
      sx.fillStyle = colorMap(f[bin] / 255); sx.fillRect(sc.width - 2, y, 2, 1);
    }
    wx.fillStyle = '#05080b'; wx.fillRect(0, 0, wc.width, wc.height);
    wx.strokeStyle = recording ? '#ff5a4f' : '#4b8ad6'; wx.beginPath();
    let rms = 0;
    for (let i = 0; i < t.length; i++) { rms += t[i] * t[i]; const x = i / t.length * wc.width, y = (1 - t[i] * 2) * wc.height / 2; i ? wx.lineTo(x, y) : wx.moveTo(x, y); }
    wx.stroke();
    rms = Math.sqrt(rms / t.length);
    $('#lvl').textContent = rms > 0 ? `${Math.round(20 * Math.log10(rms) + 94)} dB` : '–';
    let bi = 2; for (let i = 2; i < maxBin; i++) if (f[i] > f[bi]) bi = i;
    $('#dom').textContent = f[bi] > 40 ? `${Math.round(bi * ctx.sampleRate / an.fftSize)} Hz` : '–';
    if (recording) $('#recInfo').innerHTML = `<span class="rec-dot"></span> Grabando… ${((performance.now() - startT) / 1000).toFixed(1)} s`;
  }

  function analyze(mode, x, sr) {
    const rpm = Number($('#rpm').value) || 0;
    if (mode === 'idle') return analyzeIdle(x, sr);
    if (mode === 'crank') return { notes: crankNotes(analyzeCranking(x, sr)) };
    if (mode === 'pump') return analyzePump(x, sr);
    return analyzeNoise(x, sr, rpm);
  }
  function showResult(title, mode, x, sr, target = $('#result')) {
    const r = analyze(mode, x, sr);
    const pill = (c) => c === 'bad' ? 'bad' : c === 'warn' ? 'warn' : c === 'ok' ? 'ok' : '';
    target.innerHTML = `<div class="card"><h3 style="margin-top:0">${esc(title)}</h3>
      ${r.notes.map(([c, t]) => `<p><span class="pill ${pill(c)}">${c === 'bad' ? 'Atención' : c === 'warn' ? 'Revisar' : c === 'ok' ? 'Bien' : 'Nota'}</span> ${esc(t)}</p>`).join('')}
    </div>`;
    return r;
  }

  async function record() {
    if (recording) return stopRec();
    if ($('#mode').value === 'crank' && !$('#crankOk').checked) { $('#recInfo').textContent = 'Marca la casilla de arriba para grabar un arranque.'; return; }
    if (!(await open())) return;
    if (ctx.state === 'suspended') await ctx.resume();
    chunks = []; recMode = $('#mode').value; recording = true; startT = performance.now();
    $('#rec').textContent = '⏹️ Detener';
    $('#live').textContent = '⏹️ Apagar micrófono';
    timer = setTimeout(stopRec, MODES[recMode].secs * 1000);
  }
  function stopRec() {
    clearTimeout(timer); recording = false; $('#rec').textContent = '⏺️ Grabar';
    const n = chunks.reduce((a, c) => a + c.length, 0);
    if (n < ctx.sampleRate * 1.5) { $('#recInfo').textContent = 'Grabación muy corta. Intenta de nuevo.'; return; }
    const x = new Float32Array(n); let o = 0; for (const c of chunks) { x.set(c, o); o += c.length; }
    const sr = ctx.sampleRate, mode = recMode;
    $('#recInfo').textContent = `Grabado ${(n / sr).toFixed(1)} s`;
    showResult(`Resultado: ${MODES[mode].n}`, mode, x, sr);
    saved.unshift({ x, sr, mode, t: new Date() });
    renderSaved();
  }

  let playing = null;
  const stopPlay = () => { if (playing) { const a = playing; playing = null; a.close().catch(() => {}); } };
  function play(x, sr) {
    stopPlay();
    const ac = new (window.AudioContext || window.webkitAudioContext)();
    const b = ac.createBuffer(1, x.length, sr); b.copyToChannel(x, 0);
    const s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start();
    playing = ac; s.onended = () => { if (playing === ac) stopPlay(); };
  }
  function renderSaved() {
    $('#saved').innerHTML = saved.map((s, i) => `<div class="card row" style="justify-content:space-between">
      <span>${s.t.toLocaleTimeString('es-BO')} · ${MODES[s.mode].n} · ${(s.x.length / s.sr).toFixed(1)} s</span>
      <span><button class="btn small" data-play="${i}">▶️</button><button class="btn small" data-dl="${i}">⬇️ WAV</button></span></div>`).join('');
    el.querySelectorAll('[data-play]').forEach((b) => b.onclick = () => { const s = saved[b.dataset.play]; play(s.x, s.sr); });
    el.querySelectorAll('[data-dl]').forEach((b) => b.onclick = () => {
      const s = saved[b.dataset.dl]; const a = document.createElement('a');
      a.href = URL.createObjectURL(wav(s.x, s.sr)); a.download = `uno-${s.mode}-${s.t.toISOString().slice(0, 19).replace(/:/g, '')}.wav`; a.click();
    });
  }

  $('#examples').innerHTML = EXAMPLES.map(([k, n, m]) => `<div class="card"><div class="row" style="justify-content:space-between"><b>${esc(n)}</b>
    <span><button class="btn small" data-ex="${k}">▶️ Oír</button><button class="btn small" data-an="${k}" data-m="${m}">🔍 Analizar</button></span></div><canvas class="wave" data-wv="${k}" width="600" height="60" style="height:60px"></canvas><div id="exr-${k}"></div></div>`).join('');
  const cache = {};
  const getEx = (k) => (cache[k] ||= synth(k));
  // dibuja la forma de onda de cada ejemplo para ver su patrón
  el.querySelectorAll('[data-wv]').forEach((c) => {
    const { x } = getEx(c.dataset.wv); const g = c.getContext('2d'); const W = c.width, H = c.height, n = Math.floor(x.length / W);
    g.fillStyle = '#05080b'; g.fillRect(0, 0, W, H); g.fillStyle = '#4b8ad6';
    for (let i = 0; i < W; i++) { let mx = 0; for (let j = i * n; j < (i + 1) * n; j++) mx = Math.max(mx, Math.abs(x[j])); g.fillRect(i, H / 2 - mx * H / 2, 1, Math.max(1, mx * H)); }
  });
  el.querySelectorAll('[data-ex]').forEach((b) => b.onclick = () => { const { x, sr } = getEx(b.dataset.ex); play(x, sr); });
  el.querySelectorAll('[data-an]').forEach((b) => b.onclick = () => { const { x, sr } = getEx(b.dataset.an); showResult('Análisis del ejemplo', b.dataset.m, x, sr, $(`#exr-${b.dataset.an}`)); });

  $('#rec').onclick = record;
  $('#live').onclick = async () => { if (stream) close(); else if (await open()) { await ctx.resume(); $('#live').textContent = '⏹️ Apagar micrófono'; } };
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) $('#recInfo').innerHTML = '<span class="pill bad">Sin micrófono</span> Abre la página con https en Chrome.';
  return () => { gone = true; stopPlay(); close(); };
}

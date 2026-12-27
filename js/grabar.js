// Graba unos segundos del micrófono sin filtros y devuelve { x, sr }. Nada sale del celular.
const WORKLET = `class Cap extends AudioWorkletProcessor{process(i){const c=i[0]&&i[0][0];if(c)this.port.postMessage(c.slice(0));return true}}registerProcessor('cap',Cap);`;

export function recorder() {
  let stop = null, dead = false;
  async function record(secs, onTick = () => {}) {
    if (stop) { stop(); return null; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('Abre la app en Chrome para usar el micrófono.');
    let ended = false; stop = () => { ended = true; };
    let stream = null, ctx = null;
    try {
      try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); }
      catch (e) { throw new Error(e.name === 'NotAllowedError' ? 'Activa el permiso de micrófono para esta página.' : 'No se pudo abrir el micrófono.'); }
      if (dead) return null;
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') await ctx.resume();
      const src = ctx.createMediaStreamSource(stream), chunks = [];
      let node;
      try {
        await ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([WORKLET], { type: 'application/javascript' })));
        node = new AudioWorkletNode(ctx, 'cap'); node.port.onmessage = (e) => chunks.push(e.data);
      } catch { node = ctx.createScriptProcessor(4096, 1, 1); node.onaudioprocess = (e) => chunks.push(new Float32Array(e.inputBuffer.getChannelData(0))); }
      const mute = ctx.createGain(); mute.gain.value = 0; src.connect(node); node.connect(mute); mute.connect(ctx.destination);
      const t0 = performance.now();
      while (!ended && !dead && performance.now() - t0 < secs * 1000) { onTick((performance.now() - t0) / 1000); await new Promise((r) => setTimeout(r, 100)); }
      if (dead) return null;
      const n = chunks.reduce((a, c) => a + c.length, 0), x = new Float32Array(n); let o = 0; for (const c of chunks) { x.set(c, o); o += c.length; }
      return { x, sr: ctx.sampleRate };
    } finally {
      stop = null;
      if (stream) stream.getTracks().forEach((t) => t.stop());
      if (ctx) ctx.close().catch(() => {});
    }
  }
  return { record, busy: () => !!stop, close: () => { dead = true; if (stop) stop(); } };
}

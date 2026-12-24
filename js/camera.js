// Diagnóstico con cámara: mirar con linterna/zoom, analizador de color y detector de movimiento.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const CHECKLIST = [
  ['Varilla de aceite', 'Saca la varilla, límpiala, vuelve a meterla y sácala. El nivel debe quedar entre MIN y MAX. Usa el modo Color con una gota en papel blanco.'],
  ['Depósito de refrigerante', 'Con el motor frío, el nivel debe estar entre las marcas. Mira si el líquido tiene manchas de aceite o color marrón.'],
  ['Bornes de la batería', 'Busca polvo blanco o verde y cables flojos. Una conexión sucia puede impedir el arranque.'],
  ['Correa de accesorios', 'Busca grietas, partes brillantes o bordes deshilachados.'],
  ['Fugas debajo del auto', 'Mira el piso donde dormió el auto: negro = aceite, verde/rosa = refrigerante, olor a gasolina = combustible (no arranques si gotea gasolina).'],
  ['Mangueras y cables', 'Busca mangueras rajadas, abrazaderas flojas o cables roídos (los ratones muerden cables).'],
  ['Fusibles', 'Con la linterna y el zoom, mira el hilo del fusible a contraluz.'],
  ['Humo del escape', 'Filma el escape al arrancar y usa el modo Color: blanco, azul o negro dicen cosas distintas.'],
];

function hsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0; const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  return { h, s, l };
}

const MODES = {
  aceite: { ref: [['#d9a441', 'Nuevo'], ['#8a5a22', 'Usado'], ['#3a2410', 'Muy usado'], ['#141010', 'Negro'], ['#cdb89a', 'Lechoso: peligro']], n: 'Aceite (gota en papel blanco)', f({ h, s, l }) {
    if (l > 0.62 && s < 0.38 && h > 20 && h < 70) return ['bad', 'Color café con leche o lechoso', 'Puede haber agua o refrigerante mezclado con el aceite (por ejemplo, junta de culata). No manejes y llévalo al taller.'];
    if (l < 0.16) return ['warn', 'Negro', 'Aceite muy usado. Revisa cuándo fue el último cambio.'];
    if (l < 0.42) return ['ok', 'Marrón oscuro', 'Aceite usado, normal si ya tiene varios miles de km.'];
    if (h >= 20 && h <= 65) return ['ok', 'Ámbar o miel', 'Aceite nuevo o con poco uso.'];
    return ['', 'No reconocido', 'Pon la gota sobre papel blanco, con buena luz, y llena el cuadro con la mancha.'];
  }},
  humo: { ref: [['#e9eef2', 'Blanco'], ['#8fa3c0', 'Azulado'], ['#9a9a9a', 'Gris'], ['#2a2a2a', 'Negro']], n: 'Humo del escape', f({ h, s, l }) {
    if (l < 0.3) return ['bad', 'Negro o gris oscuro', 'Mezcla con exceso de gasolina: inyector que gotea, sensor o filtro de aire. Consumo alto.'];
    if (h >= 185 && h <= 260 && s > 0.08) return ['bad', 'Azulado', 'El motor quema aceite (anillos, retenes de válvula). Revisa el nivel de aceite seguido.'];
    if (l > 0.68 && s < 0.18) return ['warn', 'Blanco', 'Si es poco y se va al calentar, es vapor normal. Si es denso, constante y huele dulce, puede estar quemando refrigerante.'];
    return ['', 'Gris claro', 'Difícil de interpretar. Filma contra un fondo oscuro y de día.'];
  }},
  bujia: { ref: [['#b88a5a', 'Café claro: bien'], ['#f0ece4', 'Blanca'], ['#1c1a18', 'Negra con hollín']], n: 'Punta de la bujía', f({ h, s, l }) {
    if (l < 0.2) return ['bad', 'Negra con hollín', 'Mezcla rica o motor ahogado. Si está mojada con gasolina, llega combustible pero no hay chispa.'];
    if (l > 0.78 && s < 0.2) return ['warn', 'Blanca', 'Mezcla pobre o bujía muy caliente: puede faltar gasolina (filtro, bomba, inyector).'];
    if (h >= 15 && h <= 50 && l >= 0.3) return ['ok', 'Marrón claro / café', 'Combustión normal.'];
    return ['', 'No reconocido', 'Acerca la punta de la bujía con la linterna encendida y llena el cuadro.'];
  }},
  refrigerante: { ref: [['#e2556b', 'Rojo/rosa'], ['#3fbf6f', 'Verde'], ['#f08a2a', 'Naranja'], ['#d8e6ee', 'Casi agua'], ['#7a4a22', 'Óxido']], n: 'Refrigerante en el depósito', f({ h, s, l }) {
    if (s < 0.12 && l > 0.55) return ['warn', 'Casi transparente', 'Parece agua sola o aditivo muy diluido. El aditivo protege la bomba de agua.'];
    if (h >= 15 && h <= 45 && l < 0.5) return ['bad', 'Marrón u óxido', 'Refrigerante viejo con óxido o con aceite. Conviene cambiarlo y revisar.'];
    return ['ok', 'Con color (rosa, verde, naranja o azul)', 'Tiene aditivo. Revisa que el nivel esté entre las marcas y que no tenga manchas de aceite.'];
  }},
  luz: { ref: [['#ff3b30', 'Roja'], ['#ffb020', 'Ámbar'], ['#36d46b', 'Verde'], ['#3d8bff', 'Azul']], n: 'Color de una luz del tablero', f({ h, s, l }) {
    if (s < 0.25) return ['', 'Sin color claro', 'Acerca más la cámara a la luz encendida.'];
    if (h < 18 || h > 340) return ['bad', 'Roja', 'Las luces rojas piden detenerse o revisar ya. Búscala en Luces del tablero.'];
    if (h < 65) return ['warn', 'Ámbar', 'Las luces ámbar piden atención pronto.'];
    if (h < 170) return ['ok', 'Verde', 'Solo informa.'];
    return ['ok', 'Azul', 'Normalmente son las luces altas.'];
  }},
};

export function mount(el) {
  el.innerHTML = `
    <h1>Diagnóstico con cámara</h1>
    <div class="row" id="camTabs">
      <button class="btn small on" data-m="mirar">🔦 Mirar</button>
      <button class="btn small" data-m="color">🎨 Color</button>
      <button class="btn small" data-m="mov">🔄 ¿Se mueve?</button>
    </div>
    <div id="camHelp" class="small muted"></div>
    <div class="video-wrap" id="vw">
      <video id="vid" playsinline muted></video>
      <div class="reticle" id="ret" hidden></div>
    </div>
    <div class="row">
      <button class="btn primary" id="startCam">▶️ Encender cámara</button>
      <button class="btn" id="torch" disabled>🔦 Linterna</button>
      <button class="btn" id="zoomIn" disabled>➕</button>
      <button class="btn" id="zoomOut" disabled>➖</button>
      <button class="btn" id="snap" disabled>📸 Foto</button>
      <button class="btn" id="flip" disabled>🔁</button>
    </div>
    <div id="panel"></div>
    <div class="disclaimer">La cámara se usa solo en tu celular; nada se sube a internet. El análisis de color depende mucho de la luz: úsalo como orientación.</div>`;

  const $ = (s) => el.querySelector(s);
  const vid = $('#vid');
  let stream = null, track = null, mode = 'mirar', facing = 'environment', zoom = 1, torchOn = false, raf = 0, gen = 0;
  const work = document.createElement('canvas');
  const wctx = work.getContext('2d', { willReadFrequently: true });

  const help = {
    mirar: 'Usa la linterna y el zoom para ver fusibles, bornes, fugas o la varilla. Sigue la lista para una revisión rápida.',
    color: 'Pon lo que quieres analizar dentro del cuadro blanco. Usa buena luz o la linterna.',
    mov: 'Apoya el celular quieto, apunta a la pieza (por ejemplo una polea) y pide que alguien dé arranque. Si la pieza gira, la barra sube. Útil para saber si una polea o el árbol de levas gira.',
  };

  function renderPanel() {
    $('#camHelp').textContent = help[mode];
    $('#ret').hidden = mode === 'mirar';
    $('#ret').className = 'reticle' + (mode === 'mov' ? ' big' : '');
    if (mode === 'mirar') {
      $('#panel').innerHTML = `<h2>Revisión rápida</h2>${CHECKLIST.map(([t, d], i) => `<details${i ? '' : ' open'}><summary>${t}</summary><p class="small">${d}</p></details>`).join('')}`;
    } else if (mode === 'color') {
      $('#panel').innerHTML = `
        <label>¿Qué estás mirando?</label>
        <select id="cmode">${Object.entries(MODES).map(([k, m]) => `<option value="${k}">${m.n}</option>`).join('')}</select>
        <div class="row" id="refs" style="margin:.5rem 0;gap:.6rem"></div>
        <div class="card row" style="align-items:flex-start;gap:.8rem">
          <div class="swatch" id="sw"></div>
          <div><span class="pill" id="cpill">…</span><h3 id="ct" style="margin:.3rem 0">Enciende la cámara</h3><p class="small" id="cd"></p></div>
        </div>
        <button class="btn small" id="freeze">⏸️ Congelar lectura</button>`;
      const drawRefs = () => { $('#refs').innerHTML = MODES[$('#cmode').value].ref.map(([c, t]) => `<div style="text-align:center;font-size:.75rem;width:64px"><div class="swatch" style="margin:0 auto;background:radial-gradient(circle at 35% 30%, #ffffff33, transparent 45%), ${c}"></div>${t}</div>`).join(''); };
      $('#cmode').onchange = drawRefs; drawRefs();
      $('#freeze').onclick = () => { frozen = !frozen; $('#freeze').textContent = frozen ? '▶️ Seguir leyendo' : '⏸️ Congelar lectura'; };
    } else {
      $('#panel').innerHTML = `
        <div class="card">
          <div class="row" style="justify-content:space-between"><b>Movimiento</b><span class="pill" id="mvp">Calibrando…</span></div>
          <div class="meter" style="margin:.5rem 0"><i id="mvm"></i></div>
          <canvas class="wave" id="mvh" width="600" height="80"></canvas>
          <p class="small muted">Mantén el celular quieto 2 segundos para calibrar. Luego pide el arranque. Si la pieza no se mueve mientras el motor gira, díselo al mecánico: puede ser la correa dentada.</p>
          <button class="btn small" id="recal">↺ Recalibrar</button>
        </div>`;
      $('#recal').onclick = () => { baseline = null; calib = []; };
    }
  }

  let frozen = false, prev = null, baseline = null, calib = [], hist = [];

  function loop() {
    raf = requestAnimationFrame(loop);
    if (!stream || vid.readyState < 2) return;
    const vw = vid.videoWidth, vh = vid.videoHeight;
    if (mode === 'color' && !frozen) {
      // muestra el centro (equivalente al cuadro)
      const sz = Math.round(Math.min(vw, vh) * 0.12 / zoomCss());
      work.width = 24; work.height = 24;
      wctx.drawImage(vid, vw / 2 - sz / 2, vh / 2 - sz / 2, sz, sz, 0, 0, 24, 24);
      const d = wctx.getImageData(0, 0, 24, 24).data;
      let r = 0, g = 0, b = 0, n = 0;
      for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
      r /= n; g /= n; b /= n;
      const c = hsl(r, g, b);
      const [cls, t, desc] = MODES[$('#cmode').value].f(c);
      $('#sw').style.background = `rgb(${r | 0},${g | 0},${b | 0})`;
      $('#cpill').className = 'pill ' + cls; $('#cpill').textContent = cls === 'bad' ? 'Atención' : cls === 'warn' ? 'Revisar' : cls === 'ok' ? 'Normal' : '¿?';
      $('#ct').textContent = t; $('#cd').textContent = desc;
    } else if (mode === 'mov') {
      const W = 64, H = 48;
      work.width = W; work.height = H;
      wctx.drawImage(vid, vw * 0.2, vh * 0.3, vw * 0.6, vh * 0.4, 0, 0, W, H);
      const d = wctx.getImageData(0, 0, W, H).data;
      const gray = new Float32Array(W * H);
      for (let i = 0; i < W * H; i++) gray[i] = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11;
      if (prev) {
        let s = 0; for (let i = 0; i < gray.length; i++) s += Math.abs(gray[i] - prev[i]);
        s /= gray.length;
        if (baseline == null) { calib.push(s); if (calib.length > 50) baseline = calib.reduce((a, b) => a + b) / calib.length + 0.8; $('#mvp').textContent = 'Calibrando…'; }
        else {
          const lvl = Math.max(0, s - baseline);
          const pct = Math.min(100, lvl * 12);
          $('#mvm').style.width = pct + '%';
          const moving = lvl > 2.5;
          $('#mvp').className = 'pill ' + (moving ? 'ok' : '');
          $('#mvp').textContent = moving ? 'Se mueve' : 'Quieto';
          hist.push(pct); if (hist.length > 300) hist.shift();
          const hc = $('#mvh'), hx = hc.getContext('2d');
          hx.clearRect(0, 0, hc.width, hc.height); hx.strokeStyle = '#3fbf7f'; hx.lineWidth = 2; hx.beginPath();
          hist.forEach((v, i) => { const x = i / 300 * hc.width, y = hc.height - v / 100 * (hc.height - 4) - 2; i ? hx.lineTo(x, y) : hx.moveTo(x, y); });
          hx.stroke();
        }
      }
      prev = gray;
    }
  }

  const zoomCss = () => (track && track.getCapabilities && track.getCapabilities().zoom) ? 1 : zoom;

  async function start() {
    stop();
    const mine = gen;
    let s;
    try {
      s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false });
    } catch (e) {
      if (mine !== gen) return;
      $('#camHelp').innerHTML = `<span class="pill bad">Sin cámara</span> ${esc(e.name === 'NotAllowedError' ? 'Diste “No permitir”. Activa el permiso de cámara para esta página en los ajustes del navegador.' : (e.message || e))}`;
      return;
    }
    // si mientras se pedía el permiso se salió de la pantalla o se volvió a tocar, apaga esta cámara
    if (mine !== gen) { s.getTracks().forEach((t) => t.stop()); return; }
    stream = s; track = stream.getVideoTracks()[0];
    vid.srcObject = stream; await vid.play().catch(() => {});
    if (mine !== gen) return;
    const caps = track.getCapabilities ? track.getCapabilities() : {};
    $('#torch').disabled = !caps.torch;
    $('#zoomIn').disabled = $('#zoomOut').disabled = $('#snap').disabled = $('#flip').disabled = false;
    $('#startCam').textContent = '⏹️ Apagar';
    zoom = caps.zoom ? caps.zoom.min : 1; applyZoom();
    prev = null; baseline = null; calib = [];
    cancelAnimationFrame(raf); loop();
  }
  function stop() {
    gen++; cancelAnimationFrame(raf);
    if (stream) stream.getTracks().forEach((t) => t.stop());
    stream = null; track = null; torchOn = false; vid.srcObject = null;
    ['#torch', '#zoomIn', '#zoomOut', '#snap', '#flip'].forEach((b) => { $(b).disabled = true; }); $('#torch').classList.remove('on');
    $('#startCam').textContent = '▶️ Encender cámara';
  }
  function applyZoom() {
    const caps = track && track.getCapabilities ? track.getCapabilities() : {};
    if (caps.zoom) { track.applyConstraints({ advanced: [{ zoom }] }).catch(() => {}); vid.style.transform = ''; }
    else vid.style.transform = `scale(${zoom})`;
  }

  $('#startCam').onclick = () => (stream ? stop() : start());
  $('#torch').onclick = () => { torchOn = !torchOn; track && track.applyConstraints({ advanced: [{ torch: torchOn }] }).catch(() => {}); $('#torch').classList.toggle('on', torchOn); };
  $('#zoomIn').onclick = () => { const c = track.getCapabilities ? track.getCapabilities().zoom : null; zoom = c ? Math.min(c.max, zoom + (c.max - c.min) / 8) : Math.min(4, zoom + 0.5); applyZoom(); };
  $('#zoomOut').onclick = () => { const c = track.getCapabilities ? track.getCapabilities().zoom : null; zoom = c ? Math.max(c.min, zoom - (c.max - c.min) / 8) : Math.max(1, zoom - 0.5); applyZoom(); };
  $('#flip').onclick = () => { facing = facing === 'environment' ? 'user' : 'environment'; start(); };
  $('#snap').onclick = () => {
    const c = document.createElement('canvas'); c.width = vid.videoWidth; c.height = vid.videoHeight;
    c.getContext('2d').drawImage(vid, 0, 0);
    c.toBlob((b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `uno-foto-${Date.now()}.jpg`; a.click(); }, 'image/jpeg', 0.9);
  };
  el.querySelectorAll('#camTabs [data-m]').forEach((b) => b.onclick = () => {
    el.querySelectorAll('#camTabs [data-m]').forEach((x) => x.classList.remove('on')); b.classList.add('on');
    mode = b.dataset.m; frozen = false; prev = null; baseline = null; calib = []; hist = []; renderPanel();
  });

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    $('#camHelp').innerHTML = '<span class="pill bad">Sin cámara</span> Este navegador no permite usar la cámara aquí. Abre la página con https en Chrome.';
  }
  renderPanel();
  return stop;
}

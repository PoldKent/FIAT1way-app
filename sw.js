// Guarda la app para usarla sin conexión.
const CACHE = 'uno-way-202612270805';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/styles.css',
  'js/app.js', 'js/data.js', 'js/icons.js', 'js/camera.js', 'js/sound.js', 'js/sound-dsp.js', 'js/sim3d.js', 'js/manual.js', 'js/sim-helpers.js', 'js/scenes-car.js', 'js/cluster.js', 'js/obd-core.js', 'js/obd.js', 'js/caso.js', 'js/asistente.js', 'js/figs.js', 'js/version.js', 'js/guias.js', 'js/modelo.js', 'js/correa.js', 'js/correas.js', 'js/buscar.js', 'js/valvulas.js', 'js/valvulas-dsp.js', 'js/grabar.js',
  'js/vendor/three.module.min.js', 'js/vendor/OrbitControls.js', 'js/vendor/RoomEnvironment.js', 'js/vendor/RoundedBoxGeometry.js',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png',
];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))); self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});
// Red primero (para recibir actualizaciones) y caché si no hay conexión.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    let r = null;
    try { r = await fetch(e.request, { cache: 'no-cache' }); } catch { /* sin conexión */ }
    // solo se guardan respuestas buenas: un error del servidor no reemplaza la copia que funciona
    if (r && r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {})); return r; }
    const hit = await caches.match(e.request, { ignoreSearch: true });
    if (hit) return hit;
    if (!r && e.request.mode === 'navigate') return (await caches.match('index.html')) || Response.error();
    return r || Response.error();
  })());
});

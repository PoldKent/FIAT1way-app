// Guarda la app para usarla sin conexión.
const CACHE = 'uno-way-202612270815';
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
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }).then((r) => { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html')))
  );
});

/* Service worker: permite instalar la app y abrirla sin conexión.
   Solo guarda los archivos de la página (mismo origen). Nunca guarda datos del servidor:
   las respuestas, mensajes e informes viajan siempre directo a Apps Script. */
const CACHE = 'convivencia-v11';
const ARCHIVOS = ['./', './index.html', './insignia.png', './logo-convivencia.png', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  // Página: primero la red (para tener siempre la última versión), y si no hay conexión, la copia guardada
  if (req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('index.html')) {
    e.respondWith(fetch(req).then((r) => { const copia = r.clone(); caches.open(CACHE).then((c) => c.put('./index.html', copia)); return r; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  // Íconos e imágenes propias: primero la copia guardada
  e.respondWith(caches.match(req).then((m) => m || fetch(req).then((r) => {
    if (r.ok) { const copia = r.clone(); caches.open(CACHE).then((c) => c.put(req, copia)); }
    return r;
  })));
});

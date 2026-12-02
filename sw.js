/* Service worker: guarda la app para usarla sin internet (versión web / GitHub Pages) */
const CACHE = 'preingreso-v1.0.0';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/styles.css',
  'js/util.js', 'js/db.js', 'js/engine.js', 'js/app.js', 'js/pwa.js',
  'js/content/helpers.js', 'js/content/ifotens.js', 'js/content/ecope.js', 'js/content/ipemat.js', 'js/content/ipc.js',
  'icons/icon-192.png', 'icons/icon-512.png'
];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then((resp) => { const copy = resp.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return resp; }).catch(() => caches.match('index.html'))));
});

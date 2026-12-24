// Duallhas: permite instalar el juego como app.
// Siempre intenta bajar la versión más nueva de internet; si no hay conexión, usa la última que guardó.
const CACHE = 'nma-v3';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './persecucion.mp3'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {})))));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // lo de afuera (multijugador) no se toca
  e.respondWith(
    fetch(e.request, {cache: 'no-cache'}).then(r => {   // siempre pregunta al servidor si hay versión nueva
      if (r && r.ok && r.type === 'basic'){ const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); }
      return r;
    }).catch(() => caches.match(e.request, {ignoreSearch: true}))
  );
});

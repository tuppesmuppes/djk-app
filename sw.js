// Offline-Unterstützung: Netzwerk zuerst, bei fehlender Verbindung Kopie aus dem Cache.
// Gecacht werden nur GET-Anfragen an diese Seite (keine Server-/Datenbankanfragen).
const CACHE = 'djk-app-v2';
const ASSETS = ['./index.html', './manifest.json', './scout.html', './libs/html2canvas.min.js', './libs/jspdf.umd.min.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(ASSETS.map(u => c.add(u).catch(() => {})))));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req, {ignoreSearch: true}))
  );
});

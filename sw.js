const CACHE = 'christmas-v1';
const STATIC = ['/', '/index.html', '/manifest.json'];
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c =>
      Promise.all(STATIC.map(u => c.add(u).catch(() => null)))
    ).then(() => self.skipWaiting())
  );
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', e => {
  if (e.request.mode === 'navigate') { e.respondWith(fetch(e.request, { cache: 'no-store' })); return; }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
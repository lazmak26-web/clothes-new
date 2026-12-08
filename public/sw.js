const CACHE = 'christmas-v5';                 // BUMP ON EVERY DEPLOY
const SHELL = ['/index.html', '/config.js', '/manifest.json', '/icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const cacheable = r => r && (r.ok || r.type === 'opaque');

/* network-first: a cached config.js can carry an abandoned receiver */
const fresh = (req, fallbackKey) =>
  fetch(req, { cache: 'no-store' })
    .then(r => {
      if (cacheable(r)) caches.open(CACHE).then(c => c.put(fallbackKey, r.clone())).catch(() => {});
      return r;
    })
    .catch(async () => (await caches.match(fallbackKey)) || Response.error());

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (!req.url.startsWith('http')) return;

  if (req.mode === 'navigate') return e.respondWith(fresh(req, '/index.html'));
  if (new URL(req.url).pathname === '/config.js') return e.respondWith(fresh(req, '/config.js'));

  e.respondWith(
    caches.match(req).then(hit => {
      const net = fetch(req)
        .then(r => {
          if (cacheable(r)) caches.open(CACHE).then(c => c.put(req, r.clone())).catch(() => {});
          return r;
        })
        .catch(() => hit || Response.error());
      return hit || net;
    })
  );
});